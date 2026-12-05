import { sha3_256 } from "@noble/hashes/sha3";
import { bytesToHex } from "@noble/hashes/utils";

export const createETag = (forContent: string): string => {
    return bytesToHex(sha3_256(forContent));
};
