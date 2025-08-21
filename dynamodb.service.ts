/* import { Injectable } from '@nestjs/common';
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

@Injectable()
export class DynamoDbService {
  private client: DynamoDBDocumentClient;
  private docClient: DynamoDBDocumentClient;

  constructor() {
    const client = new DynamoDBClient({
      region: "local",
      endpoint: "http://localhost:8000",
      credentials: {
        accessKeyId: "fakeMyKeyId",
        secretAccessKey: "fakeSecretAccessKey",
      },
    });
     console.log('Using DynamoDB endpoint:', this.client.config.endpoint);
    this.client = DynamoDBDocumentClient.from(client);
  }

  getClient() {
    return this.client;
  }
}
 */

import { Injectable, OnModuleInit } from '@nestjs/common';
import { DynamoDBClient, DescribeTableCommand, ListTablesCommand } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

@Injectable()
export class DynamoDbService {
  private client: DynamoDBClient; 
  private docClient: DynamoDBDocumentClient;
  
  async logConfig() {
  const region = typeof this.client.config.region === 'function'
    ? await this.client.config.region()
    : this.client.config.region;

  const endpoint = typeof this.client.config.endpoint === 'function'
    ? await this.client.config.endpoint()
    : this.client.config.endpoint;

  console.log('DynamoDB client configured with:', { region, endpoint });
}

  constructor() {
    this.client = new DynamoDBClient({
      region: "us-east-1",  // Change to a valid region
      endpoint: "http://localhost:8000",
      credentials: {
        accessKeyId: "fakeMyKeyId",
        secretAccessKey: "fakeSecretAccessKey",
      },
    });

    this.docClient = DynamoDBDocumentClient.from(this.client);

    
    this.logConfig();
  }

  async onModuleInit() {
    try {
      const data = await this.client.send(new ListTablesCommand({}));
      console.log("Tables at app start:", data.TableNames);
    } catch (err) {
      console.error("Error listing tables in app:", err);
    }
  }

  getClient() { 
    return this.docClient;
  }

  async checkTableExists(tableName: string): Promise<boolean> {
    console.log('Checking table with name:', tableName);

    try {
      const result = await this.client.send(new DescribeTableCommand({ TableName: tableName }));
      console.log('DescribeTableCommand result:', result);
      return true;
    } catch (err: any) {
      console.error('Error in checkTableExists:', err);
      if (err.name === 'ResourceNotFoundException') return false;
      throw err;
    }
}


async listTables() {
    try {
      const data = await this.client.send(new ListTablesCommand({}));
      console.log('Tables in DynamoDB:', data.TableNames);
      return data.TableNames;
    } catch (err) {
      console.error('Error listing tables:', err);
      throw err;
    }
  }
}
