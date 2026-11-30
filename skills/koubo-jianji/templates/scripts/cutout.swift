// 图片抠主体（人像贴纸用）：macOS Vision 前景实例分割 → 透明底 PNG，裁到主体外框
// usage: swift cutout.swift <in.jpg|png> <out.png> [x y]   x y = 0–1 的点（左上为原点），只留这个点所在的那个主体
import Vision
import CoreImage
import AppKit

let inURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outURL = URL(fileURLWithPath: CommandLine.arguments[2])
let ci = CIImage(contentsOf: inURL)!
let req = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: ci, options: [:])
try handler.perform([req])
guard let res = req.results?.first else { print("no subject"); exit(1) }
var keep = res.allInstances
if CommandLine.arguments.count >= 5, let px = Double(CommandLine.arguments[3]), let py = Double(CommandLine.arguments[4]) {
  let m = res.instanceMask
  CVPixelBufferLockBaseAddress(m, .readOnly)
  let w = CVPixelBufferGetWidth(m), h = CVPixelBufferGetHeight(m), stride = CVPixelBufferGetBytesPerRow(m)
  let base = CVPixelBufferGetBaseAddress(m)!.assumingMemoryBound(to: UInt8.self)
  let label = Int(base[Int(py * Double(h - 1)) * stride + Int(px * Double(w - 1))])
  CVPixelBufferUnlockBaseAddress(m, .readOnly)
  if label > 0 { keep = IndexSet(integer: label) }
}
let buf = try res.generateMaskedImage(ofInstances: keep, from: handler, croppedToInstancesExtent: true)
let out = CIImage(cvPixelBuffer: buf)
let ctx = CIContext()
try ctx.writePNGRepresentation(of: out, to: outURL, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("ok \(Int(out.extent.width))x\(Int(out.extent.height))")
