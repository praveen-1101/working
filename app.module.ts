import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EntitlementsService } from './entitlements/entitlements.service';
import { EntitlementsController } from './entitlements/entitlements.controller';
import { EntitlementsModule } from './entitlements/entitlements.module';
import { DynamoDbModule } from './dynamodb/dynamodb.module';
import { DocumentsService } from './documents/documents.service';
import { DocumentsController } from './documents/documents.controller';
import { DocumentsModule } from './documents/documents.module';

@Module({
  imports: [EntitlementsModule, DynamoDbModule, DocumentsModule],
  controllers: [AppController, DocumentsController],
  providers: [AppService, DocumentsService],
})
export class AppModule {} 
