import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { PushNotificationsService } from './push-notifications/push-notifications.service';

@Controller()
export class AppController {
  constructor(private readonly PushNotificationsService: PushNotificationsService) { }

  @Post('send-notification')
  sendNotification(@Body() body: { to: string[] }) {
    // const toTokens = [
    //   'ExponentPushToken[dWTJZgAz9XZVrLyMOGUANc]'
    // ]

    this.PushNotificationsService.sendNotification(body.to)
  }

}
