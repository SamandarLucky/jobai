import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema()
export class RevokedToken {
  @Prop({ required: true, unique: true })
  jti: string;

  @Prop({ required: true, expires: 0 })
  expiresAt: Date;
}

export const RevokedTokenSchema = SchemaFactory.createForClass(RevokedToken);
