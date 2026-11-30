// 多人照片只抠一个人：Vision 人物实例分割，留 (x,y) 那一点所在的人 → 透明底 PNG（裁到人物外框）
// usage: person <in> <out.png> x y
import Vision
import CoreImage
let ci = CIImage(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))!
let px = Double(CommandLine.arguments[3])!, py = Double(CommandLine.arguments[4])!
let req = VNGeneratePersonInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: ci, options: [:])
try handler.perform([req])
guard let res = req.results?.first else { print("no person"); exit(1) }
let m = res.instanceMask
CVPixelBufferLockBaseAddress(m, .readOnly)
let w = CVPixelBufferGetWidth(m), h = CVPixelBufferGetHeight(m), stride = CVPixelBufferGetBytesPerRow(m)
let base = CVPixelBufferGetBaseAddress(m)!.assumingMemoryBound(to: UInt8.self)
let label = Int(base[Int(py * Double(h - 1)) * stride + Int(px * Double(w - 1))])
CVPixelBufferUnlockBaseAddress(m, .readOnly)
print("instances \(res.allInstances.count) picked \(label)")
let buf = try res.generateMaskedImage(ofInstances: label > 0 ? IndexSet(integer: label) : res.allInstances, from: handler, croppedToInstancesExtent: true)
try CIContext().writePNGRepresentation(of: CIImage(cvPixelBuffer: buf), to: URL(fileURLWithPath: CommandLine.arguments[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
