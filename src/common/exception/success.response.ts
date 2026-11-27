
import { IResponse } from "../interface/response.interface";
export const successResponse = ({
  res,
  status = 200,
  message = "done",
  data,
}: IResponse) => {
  res.status(status).json({ message, data });
};
