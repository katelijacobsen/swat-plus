import type { ShiftStatus} from "./shift.entity.js";

export class ShiftModel {
    id: number;
    status: ShiftStatus;
    starting_at: Date;
    ending_at: Date;
}