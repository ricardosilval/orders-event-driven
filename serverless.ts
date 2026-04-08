import type { AWS } from '@serverless/typescript';

//import hello from '@functions/hello';

const serverlessConfiguration: AWS = {
  service: 'orders-service',
  frameworkVersion: '3',
  plugins: ['serverless-esbuild'],
  provider: {
    name: 'aws',
    runtime: 'nodejs20.x',
    apiGateway: {
      minimumCompressionSize: 1024,
      shouldStartNameWithService: true,
    },
    environment: {
      AWS_NODEJS_CONNECTION_REUSE_ENABLED: '1',
      NODE_OPTIONS: '--enable-source-maps --stack-trace-limit=1000',
      ORDERS_QUEUE_URL: {
        Ref: 'OrdersQueue',
      },
      ORDERS_TABLE: {
        Ref: 'OrdersTable'
      }
    },
    iamRoleStatements: [
      {
        Effect: 'Allow',
        Action: ['sqs:SendMessage'],
        Resource: {
          'Fn::GetAtt': ['OrdersQueue', 'Arn'],
        },
      },
      {
        Effect: 'Allow',
        Action: ['sqs:ReceiveMessage', 'sqs:DeleteMessage', 'sqs:GetQueueAttributes'],
        Resource: {
          'Fn::GetAtt': ['OrdersQueue', 'Arn'],
        },
      },
      {
        Effect: 'Allow',
        Action: [
          'dynamodb:PutItem',
          'dynamodb:UpdateItem',
          'dynamodb:GetItem'
        ],
        Resource: {
          'Fn::GetAtt': ['OrdersTable', 'Arn']
        }
      }
    ],
  },
  // import the function via paths
  functions: {
    createOrder: {
      handler: 'src/functions/createOrder/handler.handler',
      events: [
        {
          http: {
            method: 'post',
            path: 'orders',
          },
        },
      ],
    },
    processOrder: {
      handler: 'src/functions/processOrder/handler.handler',
      events: [
        {
          sqs: {
            arn: {
              'Fn::GetAtt': ['OrdersQueue', 'Arn'],
            },
          },
        },
      ],
    },
  },
  package: { individually: true },
  custom: {
    esbuild: {
      bundle: true,
      minify: false,
      sourcemap: true,
      exclude: [], // Cambiado para evitar problemas de dependencias faltantes
      target: 'node20',
      define: { 'require.resolve': undefined },
      platform: 'node',
      concurrency: 10,
    },
  },
  resources: {
    Resources: {
      OrdersQueue: {
        Type: 'AWS::SQS::Queue',
        Properties: {
          QueueName: 'orders-queue',
          RedrivePolicy: {
            deadLetterTargetArn: {
              'Fn::GetAtt': ['OrdersDLQ', 'Arn'],
            },
            maxReceiveCount: 3
          }
        },
      },
      OrdersTable: {
        Type: 'AWS::DynamoDB::Table',
        Properties: {
          TableName: 'orders-table',
          AttributeDefinitions: [
            { AttributeName: 'orderId', AttributeType: 'S' }
          ],
          KeySchema: [
            { AttributeName: 'orderId', KeyType: 'HASH' }
          ],
          BillingMode: 'PAY_PER_REQUEST'
        }
      },
      OrdersDLQ: {
        Type: 'AWS::SQS::Queue',
        Properties: {
          QueueName: 'orders-dlq',
        },
      },
    },
  },
};

module.exports = serverlessConfiguration;
