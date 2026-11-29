"""Extrai só alguns clipes de teste do volleyball_.zip (58 GB) via HTTP Range.

Uso: python fetch_volleyball_subset.py <clipes_por_partida> <destino>
"""
import io, os, re, sys, random, zipfile
import requests

FILE_ID = '17_uJgvxybtU-Pg0eh6PouYs0jSOOtpoq'
TEST = [4, 5, 9, 11, 14, 20, 21, 25, 29, 34, 35, 37, 43, 44, 45, 47]


class RangeFile:
    def __init__(self):
        self.s = requests.Session()
        r = self.s.get('https://drive.usercontent.google.com/download',
                       params={'id': FILE_ID, 'export': 'download'})
        self.params = dict(re.findall(r'name="([^"]+)" value="([^"]*)"', r.text))
        h = self.s.get('https://drive.usercontent.google.com/download', params=self.params,
                       headers={'Range': 'bytes=0-0'}, stream=True)
        self.size = int(h.headers['Content-Range'].split('/')[1]); h.close()
        self.pos = 0

    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos

    def seek(self, off, whence=0):
        self.pos = off if whence == 0 else (self.pos + off if whence == 1 else self.size + off)
        return self.pos

    cache_start, cache = 0, b''

    def prefetch(self, start, end):
        self.cache_start, self.cache = start, self._get(start, end)

    def _get(self, start, end):
        for _ in range(6):
            try:
                r = self.s.get('https://drive.usercontent.google.com/download', params=self.params,
                               headers={'Range': f'bytes={start}-{end}'}, timeout=300)
                if r.status_code == 206 and len(r.content) == end - start + 1:
                    return r.content
            except requests.RequestException:
                pass
        raise IOError(f'range {start}-{end} falhou')

    def read(self, n=-1):
        if n is None or n < 0: n = self.size - self.pos
        if n == 0 or self.pos >= self.size: return b''
        end = min(self.size, self.pos + n)
        cs, ce = self.cache_start, self.cache_start + len(self.cache)
        if not (cs <= self.pos and end <= ce):
            self.prefetch(self.pos, min(self.size, max(end, self.pos + (1 << 20))) - 1)
            cs = self.cache_start
        data = self.cache[self.pos - cs:end - cs]
        self.pos = end
        return data


def main():
    per_match, dest = int(sys.argv[1]), sys.argv[2]
    rf = RangeFile()
    print('zip size GB', rf.size / 1e9)
    z = zipfile.ZipFile(rf)
    names = z.namelist()
    print('entries', len(names), names[:5])
    random.seed(0)
    total = 0
    for m in TEST:
        clips = sorted({n.split('/')[-2] for n in names
                        if re.search(rf'(^|/){m}/\d+/\d+\.jpg$', n)})
        pick = random.sample(clips, min(per_match, len(clips)))
        for clip in pick:
            infos = [i for i in z.infolist() if re.search(rf'(^|/){m}/{clip}/\d+\.jpg$', i.filename)]
            lo = min(i.header_offset for i in infos)
            hi = max(i.header_offset + i.compress_size + 200 + len(i.filename) for i in infos)
            rf.prefetch(lo, min(rf.size, hi) - 1)
            for i in infos:
                n = i.filename; parts = n.split('/')
                out = os.path.join(dest, str(m), parts[-2], parts[-1])
                if os.path.exists(out): continue
                os.makedirs(os.path.dirname(out), exist_ok=True)
                data = z.read(n); total += len(data)
                open(out, 'wb').write(data)
        print('match', m, 'clips', pick, 'MB so far', round(total / 1e6))


if __name__ == '__main__':
    main()
