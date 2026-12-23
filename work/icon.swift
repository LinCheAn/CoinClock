import CoreGraphics
import ImageIO
import Foundation
for size in [16,32,128,256,512] {
 for scale in 1...2 {
 let n = size*scale
 let c = CGContext(data:nil,width:n,height:n,bitsPerComponent:8,bytesPerRow:0,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
 c.scaleBy(x:CGFloat(n)/100,y:CGFloat(n)/100)
 let green = CGColor(red:0.04,green:0.29,blue:0.25,alpha:1)
 c.setFillColor(green)
 c.addPath(CGPath(roundedRect:CGRect(x:6,y:6,width:88,height:88),cornerWidth:21,cornerHeight:21,transform:nil));c.fillPath()
 c.setFillColor(CGColor(red:1,green:0.76,blue:0.33,alpha:1))
 c.fillEllipse(in:CGRect(x:17,y:17,width:66,height:66))
 c.setStrokeColor(green);c.setLineCap(.round);c.setLineJoin(.round);c.setLineWidth(7)
 c.move(to:CGPoint(x:50,y:70));c.addLine(to:CGPoint(x:50,y:50));c.addLine(to:CGPoint(x:65,y:41));c.strokePath()
 let url = URL(fileURLWithPath:"Coin.iconset/icon_\(size)x\(size)"+(scale==2 ? "@2x":"")+".png")
 let dst = CGImageDestinationCreateWithURL(url as CFURL,"public.png" as CFString,1,nil)!
 CGImageDestinationAddImage(dst,c.makeImage()!,nil);precondition(CGImageDestinationFinalize(dst))
 }
}
