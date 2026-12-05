import "express-session";

declare module "express-session" {

  interface SessionData {
    acc_id?: number;
  }

}
