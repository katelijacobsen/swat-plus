import {BadRequestException, ValidationPipe} from "@nestjs/common";
import {CreateShiftDto} from "./create-shift-dto.js";

describe('CreateShiftDto', () => {
    // Samme indstillinger som den globale ValidationPipe i main.ts
    const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
    const validate = (body: object) => pipe.transform(body, { type: 'body', metatype: CreateShiftDto });
    const times = { starting_at: '2026-12-17T09:00:00Z', ending_at: '2026-12-17T12:00:00Z' };

    it('accepterer en kendt status og laver tidspunkterne om til Date', async () => {
        const dto = await validate({ ...times, status: 'confirmed' });

        expect(dto.starting_at).toBeInstanceOf(Date);
        expect(dto.status).toBe('confirmed');
    });

    it('accepterer en vagt uden status', async () => {
        await expect(validate(times)).resolves.toBeInstanceOf(CreateShiftDto);
    });

    it('afviser en ukendt status', async () => {
        await expect(validate({ ...times, status: 'done' })).rejects.toThrow(BadRequestException);
    });

    it('afviser status null', async () => {
        await expect(validate({ ...times, status: null })).rejects.toThrow(BadRequestException);
    });
});
