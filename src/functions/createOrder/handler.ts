import { APIGatewayProxyHandler } from 'aws-lambda';
import { SQS } from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import { DynamoDB } from 'aws-sdk';

const dynamo = new DynamoDB.DocumentClient();

const sqs = new SQS();

export const handler: APIGatewayProxyHandler = async (event) => {
    try {
        const body = JSON.parse(event.body || '{}');
        const { productId, quantity } = body;

        if (!productId || !quantity) {
            return {
                statusCode: 400,
                body: JSON.stringify({ message: 'Invalid input' }),
            };
        }

        const orderId = uuidv4();
        const correlationId = uuidv4();

        console.log(JSON.stringify({
            level: 'INFO',
            message: 'Order received',
            orderId,
            correlationId,
            productId,
            quantity
        }));

        await dynamo.put({
            TableName: process.env.ORDERS_TABLE!,
            Item: {
                orderId,
                productId,
                quantity,
                correlationId,
                status: 'PENDING',
                createdAt: new Date().toISOString()
            }
        }).promise();

        await sqs
            .sendMessage({
                QueueUrl: process.env.ORDERS_QUEUE_URL!,
                MessageBody: JSON.stringify({
                    orderId,
                    productId,
                    quantity,
                    correlationId
                }),
            })
            .promise();

        return {
            statusCode: 200,
            body: JSON.stringify({
                orderId,
                status: 'PENDING',
            }),
        };
    } catch (error) {
        console.error(error);

        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Internal error' }),
        };
    }
};