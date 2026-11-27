import { createClient } from "redis";
import { env } from "../../config/env.service";
import { RedisClientType } from "@redis/client";

export class RedisService {
  private client: RedisClientType;
  constructor() {
    this.client = createClient({
      url: env.redisURL as string,
    });
    this.handleConnection();
  }

  handleConnection() {
    this.client.on("error", (err) => {
      console.log(err);
    });
  }

  connect() {
    this.client.connect();
    console.log("redis connect");
  }

  get(key: string) {
    return this.client.get(key);
  }

  set(key: string, value: string, EX: number) {
    return this.client.set(key, value, { EX: EX });
  }

  del(key: string) {
    return this.client.del(key);
  }

  exists(key: string) {
    return this.client.exists(key);
  }
  ttl(key: string) {
    return this.client.ttl(key);
  }
  incr(key: string) {
    return this.client.incr(key);
  }
}

export const redisService = new RedisService();
