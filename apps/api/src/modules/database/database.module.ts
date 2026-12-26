import { Module, Logger } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";

const logger = new Logger("MongoDB");

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const uri = configService.get<string>("MONGODB_URI");

        if (!uri) {
          throw new Error("MONGODB_URI is missing");
        }

        return {
          uri,
          onConnectionCreate: (connection) => {
            connection.on("connected", () => {
              logger.log("MongoDB connected successfully!");
            });

            connection.on("error", (error) => {
              logger.error(`MongoDB connection error: ${error.message}`);
            });

            return connection;
          },
        };
      },
    }),
  ],
})
export class DatabaseModule {}