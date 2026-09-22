import { z } from "zod";

export const databaseDateTimeSchema = z.string().datetime({ offset: true });
