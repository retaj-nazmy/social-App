import multer from "multer";
import { multerEnum } from "../enums/multer.enum";
import { tmpdir } from "os";

export const upload = ({
  storageKey = multerEnum.MemoryStorage,
}: {
  storageKey?: multerEnum;
}) => {
  const storage =
    storageKey == multerEnum.MemoryStorage
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: (req, file, cb) => {
            cb(null, tmpdir());
          },
          filename: (req, file, cb) => {
            let uniqueName = `${Date.now()}-${file.originalname}`;
            cb(null, uniqueName);
          },
        });

  return multer({ storage });
};
