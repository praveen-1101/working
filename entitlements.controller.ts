import { Controller, Post, Get, Put, Body, Param } from '@nestjs/common';
import { EntitlementsService } from './entitlements.service';
import type { Entitlement, Tabs } from 'src/tabs.dto';

@Controller('entitlements')
export class EntitlementsController {
  constructor(private readonly service: EntitlementsService) {}
 
  @Post('client')
  async createClient(@Body() body: Entitlement ) {
    console.log('Body:', body);
    const { clientId} = body;
    return this.service.createClientEntitlement(clientId, body);
  }

  @Post('user')
  async createUser(@Body() body: Entitlement) {
    console.log('Body:', body);
    const { userId, clientId} = body;
    if(!userId) throw new Error('userId is required');
    return this.service.createUserEntitlement(userId, clientId, body);
  }

  @Get('clients')
  async findAllClients(): Promise<Entitlement[]> {
    return await this.service.findAllClients();
  }

  @Get('users')
  async findAllUsers(): Promise<Entitlement[]> {
    return await this.service.findAllUsers();
  }

  @Get('client/:clientId')
  async findOneClient(@Param('clientId') clientId: string): Promise<Entitlement> {
    const result = await this.service.findOneClient(clientId);
    if (!result) {
      throw new Error(`Client entitlement not found for clientId: ${clientId}`);
    }
    return result;
  }

  @Get('user/:userId')
  async findOneUser(@Param('userId') userId: string): Promise<Entitlement> {
    const result = await this.service.findOneUser(userId);
    if (!result) {
      throw new Error(`User entitlement not found for userId: ${userId}`);
    }
    return result;
  }

  @Put('client/:clientId')
  async updateClient(
    @Param('clientId') clientId: string,
    @Body() dto: Partial<Entitlement>,
  ): Promise<Entitlement> {
    return await this.service.updateClient(clientId, dto);
  }

  @Put('user/:userId')
  async updateUser(
    @Param('userId') userId: string,
    @Body() dto: Partial<Entitlement>,
  ): Promise<Entitlement> {
    return await this.service.updateUser(userId, dto);
  }
   
  @Get('effective/:userId')
  getEffective(@Param('userId') userId: string) {
    return this.service.getEffectiveEntitlement(userId);
  }

  }
