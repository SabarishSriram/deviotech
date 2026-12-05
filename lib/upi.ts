import { pricing, site } from "@/data/site"
import { priceAfterDiscount } from "@/lib/referrals"

export type UpiPaymentParams = {
  /** Payee VPA / UPI ID, e.g. "devvytech@okaxis" */
  upiId: string
  /** Payee display name, e.g. "Devvy Tech" */
  payeeName?: string
  /** Amount in INR (whole rupees) */
  amount: number
  /** Short transaction note shown in the UPI app */
  note?: string
}

/** Validates a standard Indian UPI ID (VPA), e.g. "name@bank" or "9876543210@ybl". */
export function isValidUpiId(value: string) {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(value.trim())
}

/** Calculates the exact amount a student owes after any referral discount. */
export function amountForApplication(discount?: number | null) {
  return priceAfterDiscount(discount ?? 0)
}

/**
 * Builds a standard NPCI UPI deep link (`upi://pay?...`) that Google Pay,
 * PhonePe, Paytm, and BHIM scan from a QR code.
 */
export function buildUpiUri({ upiId, payeeName = site.name, amount, note }: UpiPaymentParams) {
  const cleanId = upiId.trim()
  const cleanAmount = Math.max(0, Math.round(amount)).toFixed(2)
  // UPI apps expect the raw "@" in the payee address, so keep it unencoded.
  const pa = encodeURIComponent(cleanId).replace(/%40/gi, "@")
  const pn = encodeURIComponent(payeeName.trim() || site.name)
  let uri = `upi://pay?pa=${pa}&pn=${pn}&am=${cleanAmount}&cu=INR`
  if (note?.trim()) {
    uri += `&tn=${encodeURIComponent(note.trim().slice(0, 50))}`
  }
  return uri
}

/** Default UPI ID from environment or site config (can be overridden in the admin UI). */
export const defaultUpiId = (process.env.NEXT_PUBLIC_UPI_ID ?? pricing.upiId).trim()

/* ------------------------------------------------------------------ */
/* ISO/IEC 18004 QR Code Matrix Generator (Byte mode, Level M, v1–v9)  */
/* ------------------------------------------------------------------ */

type VersionSpec = {
  version: number
  totalData: number
  ecPerBlock: number
  blocks: number[]
  align: number[]
}

const VERSIONS_M: VersionSpec[] = [
  { version: 1, totalData: 16, ecPerBlock: 10, blocks: [16], align: [] },
  { version: 2, totalData: 28, ecPerBlock: 16, blocks: [28], align: [6, 18] },
  { version: 3, totalData: 44, ecPerBlock: 26, blocks: [44], align: [6, 22] },
  { version: 4, totalData: 64, ecPerBlock: 18, blocks: [32, 32], align: [6, 26] },
  { version: 5, totalData: 86, ecPerBlock: 24, blocks: [43, 43], align: [6, 30] },
  { version: 6, totalData: 108, ecPerBlock: 16, blocks: [27, 27, 27, 27], align: [6, 34] },
  { version: 7, totalData: 124, ecPerBlock: 18, blocks: [31, 31, 31, 31], align: [6, 22, 38] },
  { version: 8, totalData: 154, ecPerBlock: 22, blocks: [38, 38, 39, 39], align: [6, 24, 42] },
  { version: 9, totalData: 182, ecPerBlock: 22, blocks: [36, 36, 36, 37, 37], align: [6, 26, 46] },
]

const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
;(() => {
  let x = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x = (x << 1) ^ (x & 0x80 ? 0x11d : 0)
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]
})()

function gfMul(a: number, b: number) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]
}

function rsGeneratorPoly(degree: number) {
  let poly = new Uint8Array([1])
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1)
    const factor = GF_EXP[i]
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], factor)
    }
    poly = next
  }
  return poly
}

function rsRemainder(data: Uint8Array, ecCount: number) {
  const gen = rsGeneratorPoly(ecCount)
  const rem = new Uint8Array(ecCount)
  for (const byte of data) {
    const factor = byte ^ rem[0]
    rem.copyWithin(0, 1)
    rem[ecCount - 1] = 0
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] ^= gfMul(gen[j + 1], factor)
      }
    }
  }
  return rem
}

/** Precomputed 15-bit format strings for Level M (00) across masks 0–7 (BCH + XOR 0x5412). */
const FORMAT_BITS_M = [0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0]

/**
 * Encodes a UTF-8 string into a square boolean matrix representing dark (true)
 * and light (false) QR modules.
 */
export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text)
  const spec = VERSIONS_M.find((v) => bytes.length + 2 <= v.totalData)
  if (!spec) {
    throw new Error("QR payload too long (max 180 bytes)")
  }

  // 1. Build data codewords: 4-bit mode (0100) + 8-bit length + bytes + 4-bit terminator (0000)
  const dataCodewords = new Uint8Array(spec.totalData)
  const bits: number[] = []
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1)
  }
  pushBits(0b0100, 4)
  pushBits(bytes.length, 8)
  for (const b of bytes) pushBits(b, 8)
  pushBits(0, Math.min(4, spec.totalData * 8 - bits.length))
  while (bits.length % 8 !== 0) bits.push(0)

  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b]
    dataCodewords[i] = byte
  }
  const pads = [0xec, 0x11]
  for (let i = bits.length / 8, p = 0; i < spec.totalData; i++, p++) {
    dataCodewords[i] = pads[p % 2]
  }

  // 2. Split into blocks, compute Reed-Solomon EC, and interleave
  const dataBlocks: Uint8Array[] = []
  const ecBlocks: Uint8Array[] = []
  let offset = 0
  for (const len of spec.blocks) {
    const block = dataCodewords.slice(offset, offset + len)
    dataBlocks.push(block)
    ecBlocks.push(rsRemainder(block, spec.ecPerBlock))
    offset += len
  }

  const finalCodewords: number[] = []
  const maxDataLen = Math.max(...spec.blocks)
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) finalCodewords.push(block[i])
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const block of ecBlocks) {
      finalCodewords.push(block[i])
    }
  }

  // 3. Initialise module grid
  const size = spec.version * 4 + 17
  const modules: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false))
  const isFunction: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false))

  const setFunction = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return
    modules[r][c] = dark
    isFunction[r][c] = true
  }

  // Finder patterns + 1-cell white separators
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
        const ring = dr === 0 || dr === 6 || dc === 0 || dc === 6
        const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4
        setFunction(top + dr, left + dc, inside && (ring || core))
      }
    }
  }
  drawFinder(0, 0)
  drawFinder(0, size - 7)
  drawFinder(size - 7, 0)

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunction(6, i, i % 2 === 0)
    setFunction(i, 6, i % 2 === 0)
  }

  // Alignment patterns
  for (const r of spec.align) {
    for (const c of spec.align) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1
          setFunction(r + dr, c + dc, dark)
        }
      }
    }
  }

  // Version information (required for version 7 and above)
  if (spec.version >= 7) {
    let rem = spec.version
    for (let i = 0; i < 12; i++) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    }
    const versionBits = (spec.version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const dark = ((versionBits >> i) & 1) === 1
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      setFunction(a, b, dark)
      setFunction(b, a, dark)
    }
  }

  // Dark module and reserved format-info areas
  setFunction(size - 8, 8, true)
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      if (!isFunction[8][i]) setFunction(8, i, false)
      if (!isFunction[i][8]) setFunction(i, 8, false)
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunction(8, size - 1 - i, false)
    setFunction(size - 1 - i, 8, false)
  }

  // 4. Place data + EC bits in standard zig-zag
  let bitIdx = 0
  const totalBits = finalCodewords.length * 8
  let upward = true
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5 // skip vertical timing column
    for (let v = 0; v < size; v++) {
      const r = upward ? size - 1 - v : v
      for (let j = 0; j < 2; j++) {
        const c = right - j
        if (!isFunction[r][c]) {
          const dark =
            bitIdx < totalBits ? ((finalCodewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1 : false
          modules[r][c] = dark
          bitIdx++
        }
      }
    }
    upward = !upward
  }

  // 5. Apply mask 0: (r + c) % 2 === 0 on non-function modules, then write format bits
  const mask = 0
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunction[r][c] && (r + c) % 2 === 0) {
        modules[r][c] = !modules[r][c]
      }
    }
  }

  const fmt = FORMAT_BITS_M[mask]
  const bit = (i: number) => ((fmt >> i) & 1) === 1
  // Top-left format info (15 bits split across row 8 and column 8)
  for (let i = 0; i <= 5; i++) modules[i][8] = bit(i)
  modules[7][8] = bit(6)
  modules[8][8] = bit(7)
  modules[8][7] = bit(8)
  for (let i = 9; i < 15; i++) modules[8][14 - i] = bit(i)
  // Second copy: 8 bits along row 8 (top-right), 7 bits down column 8 (bottom-left)
  for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = bit(i)
  for (let i = 8; i < 15; i++) modules[size - 15 + i][8] = bit(i)
  // The always-dark module sits above the bottom-left format copy
  modules[size - 8][8] = true

  return modules
}
