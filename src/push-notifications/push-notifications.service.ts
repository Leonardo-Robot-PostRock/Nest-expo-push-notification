import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Expo, ExpoPushMessage, ExpoPushTicket } from 'expo-server-sdk';

@Injectable()
export class PushNotificationsService {
    private expo = new Expo({
        accessToken: process.env.EXPO_ACCESS_TOKEN,
        /*
         * @deprecated
         * The optional useFcmV1 parameter defaults to true, as FCMv1 is now the default for the Expo push service.
         *
         * If using FCMv1, the useFcmV1 parameter may be omitted.
         * Set this to false to have Expo send to the legacy endpoint.
         *
         * See https://firebase.google.com/support/faq#deprecated-api-shutdown
         * for important information on the legacy endpoint shutdown.
         *
         * Once the legacy service is fully shut down, the parameter will be removed in a future PR.
         */
        useFcmV1: true,
    });

    async sendNotification(toTokens: string[]) {
        const areExpoTokens = toTokens.every(token => Expo.isExpoPushToken(token));

        if (!areExpoTokens) {
            throw new BadRequestException('Invalid expo push tokens');
        }

        const messages: ExpoPushMessage[] = toTokens.map(token => ({
            to: token,
            sound: 'default',
            body: 'This is a test notification from my backend',
            title: 'Hola Mundo',
            data: { chatId: 'ABC-1234' }
        }))

        const chunks = this.expo.chunkPushNotifications(messages)
        const tickets: ExpoPushTicket[] = []

        for (const chunk of chunks) {
            try {
                const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
                tickets.push(...ticketChunk)
            } catch (error) {
                console.log(error);
                throw new InternalServerErrorException('Error sending push notification chunks')
            }
        }
    }


}
