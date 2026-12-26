import zlib,struct,numpy as np
def save(p,a,k=8):
    a=np.kron(np.asarray(a,dtype='uint8'),np.ones((k,k),'uint8')); h,w=a.shape
    c=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(p,'wb').write(b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,h,8,0,0,0,0))+c(b'IDAT',zlib.compress(b''.join(b'\0'+r.tobytes() for r in a)))+c(b'IEND',b''))
