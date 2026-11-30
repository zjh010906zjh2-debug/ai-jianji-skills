// Person matte via macOS Vision (VNGeneratePersonSegmentationRequest).
// usage: swift matte.swift <in.mp4>  → raw gray8 frames on stdout; "WxH" of the mask on stderr first line.
import AVFoundation
import Vision
import CoreImage

let url = URL(fileURLWithPath: CommandLine.arguments[1])
let asset = AVURLAsset(url: url)
let track = asset.tracks(withMediaType: .video)[0]
let reader = try! AVAssetReader(asset: asset)
let out = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
reader.add(out)
reader.startReading()

let req = VNGeneratePersonSegmentationRequest()
req.qualityLevel = .accurate
req.outputPixelFormat = kCVPixelFormatType_OneComponent8
let stdout = FileHandle.standardOutput
var printed = false
var n = 0

while let sample = out.copyNextSampleBuffer(), let pb = CMSampleBufferGetImageBuffer(sample) {
  autoreleasepool {
    let handler = VNImageRequestHandler(cvPixelBuffer: pb, options: [:])
    try! handler.perform([req])
    let mask = req.results![0].pixelBuffer
    CVPixelBufferLockBaseAddress(mask, .readOnly)
    let w = CVPixelBufferGetWidth(mask), h = CVPixelBufferGetHeight(mask)
    let stride = CVPixelBufferGetBytesPerRow(mask)
    let base = CVPixelBufferGetBaseAddress(mask)!.assumingMemoryBound(to: UInt8.self)
    if !printed { FileHandle.standardError.write("\(w)x\(h)\n".data(using: .utf8)!); printed = true }
    var data = Data(capacity: w * h)
    for y in 0..<h { data.append(base + y * stride, count: w) }
    CVPixelBufferUnlockBaseAddress(mask, .readOnly)
    stdout.write(data)
    n += 1
  }
}
FileHandle.standardError.write("frames \(n)\n".data(using: .utf8)!)
