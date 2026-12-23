import struct,pathlib
def block(tag,data):
    return tag.encode()+struct.pack('>I',len(data)+8)+data
data=b''
for size,tag in zip([16,32,128,256,512],['icp4','icp5','ic07','ic08','ic09']):
    for suffix,key in [('',tag),('@2x',{16:'ic11',32:'ic12',128:'ic13',256:'ic14',512:'ic10'}[size])]:
        data+=block(key,pathlib.Path(f'Coin.iconset/icon_{size}x{size}{suffix}.png').read_bytes())
pathlib.Path('CoinClock Native.app/Contents/Resources/Coin.icns').write_bytes(block('icns',data))
