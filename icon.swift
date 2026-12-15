import AppKit
let image = NSImage(size:NSSize(width:1024,height:1024))
image.lockFocus()
let frame=NSRect(x:53,y:53,width:918,height:918)
NSBezierPath(roundedRect:frame,xRadius:213,yRadius:213).addClip()
func color(_ rgb:Int)->NSColor {NSColor(srgbRed:CGFloat(rgb>>16)/255,green:CGFloat(rgb>>8&255)/255,blue:CGFloat(rgb&255)/255,alpha:1)}
NSGradient(starting:color(0xffe4bc), ending:color(0xa1d1cb))!.draw(in:frame,angle:90)
color(0xf28c59).setFill();NSBezierPath(ovalIn:NSRect(x:388,y:400,width:355,height:355)).fill()
func hill(_ col:Int,_ values:[(Int,Int)]){
 let p=NSBezierPath();p.move(to:.zero)
 for (x,y) in values{p.line(to:NSPoint(x:x,y:y))}
 p.line(to:NSPoint(x:1024,y:0));p.close();color(col).setFill();p.fill()
}
hill(0x76a59d,[(0,635),(134,700),(222,670),(415,539),(530,497),(642,432),(820,539),(1024,625)])
hill(0x346d6a,[(0,515),(150,579),(320,516),(463,432),(633,391),(1024,550)])
hill(0x173f42,[(0,391),(1024,391)])
for (i,width) in [386,248,117].enumerated(){color(0xffe0ac).setFill();NSBezierPath(roundedRect:NSRect(x:560-width/2,y:333-i*61,width:width,height:19),xRadius:10,yRadius:10).fill()}
image.unlockFocus()
try! NSBitmapImageRep(data:image.tiffRepresentation!)!.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:CommandLine.arguments[1]))
