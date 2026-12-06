import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
// Giver adgang til healthcheckservice indicators
import { TerminusModule } from "@nestjs/terminus";

@Module({
  imports: [TerminusModule],
  controllers: [HealthController]
})
export class HealthModule {}
