import { DynamoDBClient, CreateTableCommandInput, CreateTableCommand, ScalarAttributeType } from "@aws-sdk/client-dynamodb";

const params: CreateTableCommandInput = {
  TableName: "Entitlements",
  AttributeDefinitions: [
    { AttributeName: "PK", AttributeType: ScalarAttributeType.S },
    { AttributeName: "SK", AttributeType: ScalarAttributeType.S },
  ],
  KeySchema: [
    { AttributeName: "PK", KeyType: "HASH" },  // explicit string literals here
    { AttributeName: "SK", KeyType: "RANGE" },
  ],
  BillingMode: "PAY_PER_REQUEST",
};

const client = new DynamoDBClient({
  region: "us-east-1",
  endpoint: "http://localhost:8000",
  credentials: {
    accessKeyId: "fakeMyKeyId",
    secretAccessKey: "fakeSecretAccessKey",
  },
});

async function createTable() {
  try {
    const data = await client.send(new CreateTableCommand(params));
    console.log("Table created:", data);
  } catch (err) {
    console.error("Error creating table:", err);
  }
}

createTable();
