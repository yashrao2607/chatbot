import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    mobile: z.string().min(1, { message: 'Mobile cannot be empty' }),
    pan: z.string().min(1, { message: 'PAN cannot be empty' }),
  })
});

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(1, { message: 'Name cannot be empty' }),
    pan: z.string().min(1, { message: 'PAN cannot be empty' }),
    mobile: z.string().min(1, { message: 'Mobile cannot be empty' }),
    dob: z.string().min(1, { message: 'DOB cannot be empty' }),
    email: z.string().min(1, { message: 'Email cannot be empty' }),
  })
});

export const calculateSchema = z.object({
  body: z.object({
    amount: z.number({ required_error: 'Amount is required' }).positive(),
    rate: z.number({ required_error: 'Rate is required' }).positive(),
    tenureMonths: z.number({ required_error: 'Tenure is required' }).int().positive(),
    compoundingFrequency: z.enum(['SIMPLE', 'CUMULATIVE', 'MONTHLY', 'QUARTERLY'], {
      required_error: 'Frequency must be SIMPLE, CUMULATIVE, MONTHLY, or QUARTERLY'
    }),
  })
});

export const bookFdSchema = z.object({
  body: z.object({
    bankId: z.string({ required_error: 'Bank ID is required' }),
    amount: z.number({ required_error: 'Investment amount is required' }).positive(),
    tenureDays: z.number({ required_error: 'Tenure duration in days is required' }).int().positive(),
    payoutType: z.enum(['MONTHLY', 'QUARTERLY', 'CUMULATIVE'], { required_error: 'Payout type is required' }),
    roi: z.number({ required_error: 'ROI rate is required' }).positive(),
    nomineeName: z.string().min(1, { message: 'Nominee Name cannot be empty' }),
    nomineeRelation: z.string().min(1, { message: 'Nominee Relation cannot be empty' }),
    nomineeDob: z.string().min(1, { message: 'Nominee DOB cannot be empty' }),
    accountNo: z.string().min(1, { message: 'Bank account number cannot be empty' }),
    ifsc: z.string().min(1, { message: 'IFSC cannot be empty' })
  })
});

export const journeyUpdateSchema = z.object({
  body: z.object({
    currentPage: z.string({ required_error: 'Current page route is required' }),
    journeyState: z.string({ required_error: 'Journey state name is required' }),
    timeSpentDelta: z.number().int().nonnegative().optional(),
    completed: z.boolean().optional()
  })
});

export const chatMessageSchema = z.object({
  body: z.object({
    message: z.string({ required_error: 'Message text is required' }).min(1)
  })
});
