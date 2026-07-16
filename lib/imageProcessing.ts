import sharp from "sharpimport sharp from "sharp";import sharp from "sharp";
import { STYLES, StyleType }import sharp from "sharp";
import { STYLES, StyleType } from "./constants";

export async function enhanceFoodImage(
  inputBuffer: Buffer,
import sharp from "sharp";
import { STYLES, StyleType } from "./constants";

export async function enhanceFoodImage(
  inputBuffer: Buffer,
  style: StyleType = "warm"
import sharp from "sharp";
import { STYLES, StyleType } from "./constants";

export async function enhanceFoodImage(
  inputBuffer: Buffer,
  style: StyleType = "warm"
): Promise<Buffer> {
  const styleParams = STYLES[style];

  return