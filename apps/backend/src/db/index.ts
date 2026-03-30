import { connect } from "@tidbcloud/serverless";
import { drizzle } from "drizzle-orm/tidb-serverless";
import * as schema from "./schema";

export type Env = {
  DATABASE_URL: string;
  JWT_SECRET: string;
  AGORA_APP_ID: string;
  AGORA_APP_CERTIFICATE: string;
  FRONTEND_URL: string;
  ENVIRONMENT?: string;
};

export function createDb(env: Env) {
  const client = connect({ url: env.DATABASE_URL });
  return drizzle(client, { schema });
}
