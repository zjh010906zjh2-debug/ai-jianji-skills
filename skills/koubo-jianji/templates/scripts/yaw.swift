// 逐 0.04s 量人臉朝向（Vision）：找說完話轉頭 / 往前傾的幀。
// 用法：swiftc -O yaw.swift -o yaw && ./yaw host.mp4 > yaw.txt
// 輸出每行：t yaw(度) 臉中心x 臉高 臉中心y（0–1，相對畫面，y 從上往下）；沒臉時「t nan」
// 判讀：|yaw − 全片中位數| ≥ 18° = 轉頭；臉高 > 中位數 ×1.15 = 往前傾（2026-11-12 Fable 那期定的門檻）
import AVFoundation
import Vision

let url = URL(fileURLWithPath: CommandLine.arguments[1])
let asset = AVURLAsset(url: url)
let gen = AVAssetImageGenerator(asset: asset)
gen.appliesPreferredTrackTransform = true
gen.requestedTimeToleranceBefore = .zero
gen.requestedTimeToleranceAfter = .zero
gen.maximumSize = CGSize(width: 960, height: 960)
let step = CommandLine.arguments.count > 2 ? Double(CommandLine.arguments[2]) ?? 0.04 : 0.04
let dur = CMTimeGetSeconds(asset.duration)
var t = 0.0
while t < dur - 0.02 {
  if let img = try? gen.copyCGImage(at: CMTime(seconds: t, preferredTimescale: 600), actualTime: nil) {
    let req = VNDetectFaceRectanglesRequest()
    try? VNImageRequestHandler(cgImage: img).perform([req])
    if let f = (req.results ?? []).max(by: { $0.boundingBox.height < $1.boundingBox.height }) {
      let yaw = (f.yaw?.doubleValue ?? 0) * 180 / .pi
      print(String(format: "%.2f %.1f %.3f %.3f %.3f", t, yaw, f.boundingBox.midX, f.boundingBox.height, 1 - f.boundingBox.midY))
    } else {
      print(String(format: "%.2f nan", t))
    }
  }
  t += step
}
