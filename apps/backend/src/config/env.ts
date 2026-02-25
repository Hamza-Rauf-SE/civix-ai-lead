import { cleanEnv, str, num } from 'envalid';
import { config } from 'dotenv';
config();

const env = cleanEnv(process.env, {
  NODE_ENV: str({
    choices: ['development', 'production', 'staging'],
    desc: `Node environement - choices are ['development', 'production', 'staging']`
  }),
  PORT: num({
    default: 5000,
    desc: 'Port of the express server',
    example: '5000'
  }),
  DATABASE_URL: str({
    desc: 'Database url',
    example: 'postgres://postgres:postgres@localhost:5432/civix'
  }),
  JWT_ACCESS_KEY: str({
    desc: 'Jwt Access Key'
  }),

  JWT_REFRESH_KEY: str({
    desc: 'Jwt Refresh Key'
  }),
  TWILIO_ACCOUNT_SID: str({
    desc: 'Twilio Account SID'
  }),
  TWILIO_AUTH_TOKEN: str({
    desc: 'Twilio Auth Token'
  }),
  TWILIO_API_KEY: str({
    desc: 'Jwt Refresh Key'
  }),
  TWILIO_API_SECRET: str({
    desc: 'Twilio API Secret'
  }),
  TWIML_APP_SID: str({
    desc: 'Twilio TwiML App SID'
  }),
  TWILIO_NUMBER: str({
    desc: 'Twilio Phone Number'
  }),
  TOKEN_TTL_SECONDS: str({
    desc: 'Token Time To Live in seconds'
  }),
  TWILIO_SECRET_ENCRYPTION_KEY: str({
    desc: 'Twilio Secret Encryption Key'
  }),
  TWIML_APP_WEBHOOK_BASE_URL: str({
    desc: 'Twilio TwiML App Webhook Base URL',
    example: 'https://your-domain.com/twilio/webhook or through ngrok proxy'
  }),
  VAPI_API_KEY: str({
    desc: 'VAPI API Key for making outbound calls'
  }),
  VAPI_ASSISTANT_ID: str({
    desc: 'VAPI Assistant ID for AI calls'
  }),
  AWS_REGION: str({
    default: 'us-east-1',
    desc: 'AWS Region for SQS and other AWS services'
  }),
  AWS_ACCESS_KEY_ID: str({
    desc: 'AWS Access Key ID for SQS operations'
  }),
  AWS_SECRET_ACCESS_KEY: str({
    desc: 'AWS Secret Access Key for SQS operations'
  }),
  AWS_SQS_VAPI_QUEUE_URL: str({
    desc: 'AWS SQS Queue URL for VAPI call requests',
    example: 'https://sqs.us-east-1.amazonaws.com/123456789012/vapi-call-queue'
  }),
  VAPI_CALL_DELAY_MINUTES: str({
    default: '3',
    desc: 'Delay in minutes between VAPI calls in the queue processor'
  }),
  EB_SHARED_SECRET: str({
    default: 'civic',
    desc: 'EventBridge shared secret for authentication'
  }),
  EVENTBRIDGE_LAMBDA_ARN: str({
    desc: 'EventBridge Lambda function ARN for job execution',
    example: 'arn:aws:lambda:us-east-2:198763899045:function:forward-to-external-api'
  }),
  EVENTBRIDGE_SCHEDULER_ROLE_ARN: str({
    desc: 'EventBridge Scheduler execution role ARN',
    example: 'arn:aws:iam::198763899045:role/eventbridge-Scheduler-execution-role'
  }),
  SENDGRID_API_KEY: str({
    desc: 'SendGrid API Key for sending emails'
  }),
  SENDGRID_FROM_EMAIL: str({
    desc: 'SendGrid verified sender email address',
    example: 'sydhakeemabbas@gmail.com'
  })
});

export { env as config };
export default env;
