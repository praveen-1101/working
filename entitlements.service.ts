/* import { Injectable } from '@nestjs/common';
import { Entitlement } from 'src/tabs.dto';

@Injectable()
export class EntitlementsService {
    private clientEntitlements: any[] = [];
    private userEntitlements: any[] = [];

    create(entitlement: Entitlement) {
    if (entitlement.userId) {
      this.userEntitlements.push(entitlement);
      return entitlement;
    } else {
      this.clientEntitlements.push(entitlement);
      return entitlement;
    }
  }

  findAllClients(): Entitlement[] {
    return this.clientEntitlements;
  }

  findAllUsers(): Entitlement[] {
    return this.userEntitlements;
  }

  findOneClient(clientId: string): Entitlement {
    const ent = this.clientEntitlements.find(e => e.clientId === clientId);
    if (!ent) 
      throw new Error('Client entitlement not found');
    return ent;
  }

  findOneUser(userId: string, clientId: string): Entitlement {
    const ent = this.userEntitlements.find(
      e => e.userId === userId && e.clientId === clientId,
    );
    if (!ent) 
      throw new Error('User entitlement not found');
    return ent;
  }

  updateClient(clientId: string, updated: Partial<Entitlement>) {
    const idx = this.clientEntitlements.findIndex(e => e.clientId === clientId);
    if (idx === -1) throw new Error();
    this.clientEntitlements[idx] = { ...this.clientEntitlements[idx], ...updated };
    return this.clientEntitlements[idx];
  }

  updateUser(userId: string, clientId: string, updated: Partial<Entitlement>) {
    const idx = this.userEntitlements.findIndex(
      e => e.userId === userId && e.clientId === clientId,
    );
    if (idx === -1) throw new Error();
    this.userEntitlements[idx] = { ...this.userEntitlements[idx], ...updated };
    return this.userEntitlements[idx];
  }

  getEffectiveEntitlement(userId: string): Entitlement {
    const userEnt = this.userEntitlements.find(e => e.userId === userId);

    if (!userEnt) {
      throw new Error(`No entitlement found for user ${userId}`);
    }
  
    const clientId = userEnt.clientId;
  
    const clientEnt = this.clientEntitlements.find(e => e.clientId === clientId);
  
    const mergedTabs: Record<string, any> = {
      ...(clientEnt?.tabs || {}),
      ...(userEnt?.tabs || {}),
    };
  
    return {
      userId,
      clientId,
      tabs: mergedTabs,
    };
    }
}
 
 */


import { Injectable, OnModuleInit } from '@nestjs/common';
import { DynamoDbService } from '../dynamodb/dynamodb.service';
import { Entitlement } from 'src/tabs.dto';
import { PutCommand, GetCommand, ScanCommand} from '@aws-sdk/lib-dynamodb';
import { PutItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';

@Injectable()
export class EntitlementsService/*  implements OnModuleInit */{
  private readonly tableName = 'Entitlements';

  constructor(private readonly dynamoDbService: DynamoDbService) {}

/* async createClientEntitlement(clientId: string, entitlement: Entitlement): Promise<Entitlement> {
    const client = this.dynamoDbService.getClient();
    const item = {
      ...entitlement,
      PK: `CLIENT#${clientId}`,
      SK: 'ENTITLEMENT',
      clientId,
    };

    await client.send(new PutCommand({ TableName: this.tableName, Item: item }));
    return item as Entitlement;
  } */

  /* async createUserEntitlement(clientId: string, userId: string, entitlement: Entitlement): Promise<Entitlement> {
    const client = this.dynamoDbService.getClient();
    const item = {
      ...entitlement,
      PK: `CLIENT#${clientId}`,
      SK: `USER#${userId}`,
      clientId,
      userId,
    };

    await client.send(new PutCommand({ TableName: this.tableName, Item: item }));
    return item as Entitlement;
  } */
    
    async createClientEntitlement(clientId: string, entitlement: Entitlement): Promise<Entitlement> {
    if (!clientId || !entitlement.tabs) throw new Error('Missing clientId or entitlement');

    const client = this.dynamoDbService.getClient();
    const item = {
      PK: `CLIENT#${clientId}`,
      SK: 'ENTITLEMENT',
      clientId,
      tabs: entitlement.tabs,
    };
    console.log('DynamoDB Put Item:', JSON.stringify(item, null, 2));
    await client.send(new PutCommand({ TableName: this.tableName, Item: item }));
    return item as Entitlement;
  }

  async createUserEntitlement(userId: string, clientId: string, entitlement: Entitlement): Promise<Entitlement> {
  if (!userId) throw new Error('userId is required');
  if (!clientId) throw new Error('clientId is required');
  if (!entitlement.tabs) throw new Error('entitlement.tabs is required');
  
  const client = new DynamoDBClient({
  region: 'us-east-1',
  endpoint: 'http://localhost:8000',
  credentials: {
    accessKeyId: 'fakeMyKeyId',    // Required, but value doesn't matter
    secretAccessKey: 'fakeSecretAccessKey' // Required, but value doesn't matter
  }
});
  const item = {
    PK: `USER#${userId}`,
    SK: 'ENTITLEMENT',
    userId,
    clientId,
    tabs: entitlement.tabs,
  };

  console.log('DynamoDB Put Item:', JSON.stringify(item, null, 2));
  console.log("names: ", this.tableName);
  try {
  await client.send(new PutItemCommand({ TableName: this.tableName, Item: marshall(item) }));
  console.log("succeded");
} catch (error) {
  console.error('DynamoDB PutCommand failed:', error);
  throw error;
}
  return item as Entitlement;
}

  async findAllClients(): Promise<Entitlement[]> {
    const client = this.dynamoDbService.getClient();

    const result = await client.send(
      new ScanCommand({
        TableName: this.tableName,
        FilterExpression: 'begins_with(PK, :clientPrefix)',
        ExpressionAttributeValues: {
          ':clientPrefix': 'CLIENT#',
        },
      }),
    );

    if (!result.Items) return [];

    return result.Items.map(({ PK, SK, ...rest }) => rest as Entitlement);
  }

  async findAllUsers(): Promise<Entitlement[]> {
    const client = this.dynamoDbService.getClient();

    const result = await client.send(
      new ScanCommand({
        TableName: this.tableName,
        FilterExpression: 'begins_with(PK, :userPrefix)',
        ExpressionAttributeValues: {
          ':userPrefix': 'USER#',
        },
      }),
    );

    if (!result.Items) return [];

    return result.Items.map(({ PK, SK, ...rest }) => rest as Entitlement);
  }

  /* async findOneClient(clientId: string): Promise<Entitlement> {
    const client = this.dynamoDbService.getClient();
    const pk = `CLIENT#${clientId}`;

    const result = await client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { PK: pk, SK: 'ENTITLEMENT' },
      }),
    );

    if (!result.Item) throw new Error('Client entitlement not found');

    const { PK, SK, ...entitlement } = result.Item;
    return entitlement as Entitlement;
  }
 
  async findOneUser(userId: string): Promise<Entitlement> {
    const client = this.dynamoDbService.getClient();
    const pk = `USER#${userId}`;

    const result = await client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { PK: pk, SK: 'ENTITLEMENT' },
      }),
    );

    if (!result.Item) throw new Error('User entitlement not found');

    const { PK, SK, ...entitlement } = result.Item;
    return entitlement as Entitlement;
  } */
  
    async findOneClient(clientId: string): Promise<Entitlement | null> {
    const client = this.dynamoDbService.getClient();
    const result = await client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { PK: `CLIENT#${clientId}`, SK: 'ENTITLEMENT' },
      }),
    );

    return result.Item as Entitlement ?? null;
  }

  async findOneUser(userId: string): Promise<Entitlement | null> {
    const client = this.dynamoDbService.getClient();
    const result = await client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { PK: `USER#${userId}`, SK: 'ENTITLEMENT' },
      }),
    );

    return result.Item as Entitlement ?? null;
  }

  /* async updateClient(clientId: string, updated: Partial<Entitlement>): Promise<Entitlement> {
    const existing = await this.findOneClient(clientId);
    const merged = { ...existing, ...updated };

    const client = this.dynamoDbService.getClient();

    await client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          PK: `CLIENT#${clientId}`,
          SK: 'ENTITLEMENT',
          ...merged,
        },
      }),
    );
    return merged;
  } */
  
  async updateClient(clientId: string, updated: Partial<Entitlement>): Promise<Entitlement> {
  const existing = await this.findOneClient(clientId);

  if (!existing) {
    throw new Error(`Client entitlement not found for clientId: ${clientId}`);
  }

  const merged: Entitlement = {
    ...existing,
    ...updated,
    clientId,
    tabs: updated.tabs ?? existing.tabs ?? {},
  };

  const client = this.dynamoDbService.getClient();

  await client.send(
    new PutCommand({
      TableName: this.tableName,
      Item: {
        PK: `CLIENT#${clientId}`,
        SK: 'ENTITLEMENT',
        ...merged,
      },
    }),
  );

  return merged;
}


  /* async updateUser(userId: string, updated: Partial<Entitlement>): Promise<Entitlement> {
    const existing = await this.findOneUser(userId);
    const merged = { ...existing, ...updated };

    const client = this.dynamoDbService.getClient();

    await client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          PK: `USER#${userId}`,
          SK: 'ENTITLEMENT',
          ...merged,
        },
      }),
    );

    return merged;
  } */

  async updateUser(userId: string, updated: Partial<Entitlement>): Promise<Entitlement> {
  const existing = await this.findOneUser(userId);

  if (!existing) {
    throw new Error(`User entitlement not found for userId: ${userId}`);
  }

  const merged: Entitlement = {
    ...existing,
    ...updated,
    userId,
    clientId: updated.clientId ?? existing.clientId,
    tabs: updated.tabs ?? existing.tabs ?? {},
  };

  const client = this.dynamoDbService.getClient();

  await client.send(
    new PutCommand({
      TableName: this.tableName,
      Item: {
        PK: `USER#${userId}`,
        SK: 'ENTITLEMENT',
        ...merged,
      },
    }),
  );

  return merged;
}


  /* async getEffectiveEntitlement(userId: string): Promise<Entitlement> {
    const userEnt = await this.findOneUser(userId);

    if (!userEnt) throw new Error(`No entitlement found for user ${userId}`);

    const clientEnt = await this.findOneClient(userEnt.clientId);

    // Merge tabs - user entitlement tabs take priority over client
    const mergedTabs = {
      ...(clientEnt?.tabs || {}),
      ...(userEnt?.tabs || {}),
    };

    return {
      userId,
      clientId: userEnt.clientId,
      tabs: mergedTabs,
    };
  } */


  async getEffectiveEntitlement(userId: string): Promise<Entitlement> {
    const userEnt = await this.findOneUser(userId);

    if (!userEnt) {
      throw new Error(`No entitlement found for user ${userId}`);
    }

    const clientEnt = await this.findOneClient(userEnt.clientId);
    const mergedTabs = {
      ...(clientEnt?.tabs || {}),
      ...(userEnt?.tabs || {}),
    };

    return {
      userId,
      clientId: userEnt.clientId,
      tabs: mergedTabs,
    };
  }
}
