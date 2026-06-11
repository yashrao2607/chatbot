declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        pan: string;
        mobile: string;
        dob: string;
        email: string;
        isGuest?: boolean;
      };
    }
  }
}

export {};
