import { SQSEvent } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';

const dynamo = new DynamoDB.DocumentClient();

export const handler = async (event: SQSEvent) => {

    for (const record of event.Records) {


        const body = JSON.parse(record.body);

        const { orderId, productId, quantity, correlationId } = body;

        try {

            console.log(JSON.stringify({
                level: 'INFO',
                message: 'Processing order',
                orderId,
                correlationId,
                productId
            }));

            await dynamo.update({
                TableName: process.env.ORDERS_TABLE!,
                Key: { orderId },
                UpdateExpression: 'set #status = :status',
                ExpressionAttributeNames: {
                    '#status': 'status'
                },
                ExpressionAttributeValues: {
                    ':status': 'PROCESSING'
                }
            }).promise();

            console.log(
                JSON.stringify({
                    message: 'Processing order',
                    orderId,
                    productId,
                    quantity,
                })
            );

            if (productId === 'fail') {
                throw new Error('Simulated failure');
            }

            // 🔥 Simulación de procesamiento real
            await new Promise((resolve) => setTimeout(resolve, 2000));

            console.log(
                JSON.stringify({
                    message: 'Order processed',
                    orderId,
                    status: 'COMPLETED',
                })
            );
            await dynamo.update({
                TableName: process.env.ORDERS_TABLE!,
                Key: { orderId },
                UpdateExpression: 'set #status = :status',
                ExpressionAttributeNames: {
                    '#status': 'status'
                },
                ExpressionAttributeValues: {
                    ':status': 'COMPLETED'
                }
            }).promise();

            console.log(JSON.stringify({
                level: 'INFO',
                message: 'Processing order',
                orderId,
                correlationId,
                productId
            }));

            for (const record of event.Records) {

                const body = JSON.parse(record.body);

                const { orderId, productId, quantity, correlationId } = body;

                console.log(JSON.stringify({
                    level: 'INFO',
                    message: 'Processing order',
                    orderId,
                    correlationId,
                    productId
                }));

                await dynamo.update({
                    TableName: process.env.ORDERS_TABLE!,
                    Key: { orderId },
                    UpdateExpression: 'set #status = :status',
                    ExpressionAttributeNames: {
                        '#status': 'status'
                    },
                    ExpressionAttributeValues: {
                        ':status': 'PROCESSING'
                    }
                }).promise();

                console.log(
                    JSON.stringify({
                        message: 'Processing order',
                        orderId,
                        productId,
                        quantity,
                    })
                );

                if (productId === 'fail') {
                    throw new Error('Simulated failure');
                }

                // 🔥 Simulación de procesamiento real
                await new Promise((resolve) => setTimeout(resolve, 2000));

                console.log(
                    JSON.stringify({
                        message: 'Order processed',
                        orderId,
                        status: 'COMPLETED',
                    })
                );
                await dynamo.update({
                    TableName: process.env.ORDERS_TABLE!,
                    Key: { orderId },
                    UpdateExpression: 'set #status = :status',
                    ExpressionAttributeNames: {
                        '#status': 'status'
                    },
                    ExpressionAttributeValues: {
                        ':status': 'COMPLETED'
                    }
                }).promise();

                console.log(JSON.stringify({
                    level: 'INFO',
                    message: 'Processing order',
                    orderId,
                    correlationId,
                    productId
                }));
            }

        } catch (error) {
            console.error(JSON.stringify({
                level: 'ERROR',
                message: 'Processing failed',
                orderId,
                correlationId,
                error: error.message
            }));
            throw error;
        }


    }
};