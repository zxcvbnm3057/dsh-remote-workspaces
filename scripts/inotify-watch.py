#!/usr/bin/env python3
"""Minimal Linux inotify event stream over stdout; no third-party modules."""
import ctypes
import os
import select
import struct
import sys

IN_MODIFY = 0x00000002
IN_ATTRIB = 0x00000004
IN_CLOSE_WRITE = 0x00000008
IN_MOVED_FROM = 0x00000040
IN_MOVED_TO = 0x00000080
IN_CREATE = 0x00000100
IN_DELETE = 0x00000200
IN_DELETE_SELF = 0x00000400
IN_MOVE_SELF = 0x00000800
IN_ISDIR = 0x40000000
MASK = (IN_MODIFY | IN_ATTRIB | IN_CLOSE_WRITE | IN_MOVED_FROM | IN_MOVED_TO
        | IN_CREATE | IN_DELETE | IN_DELETE_SELF | IN_MOVE_SELF)

libc = ctypes.CDLL(None, use_errno=True)
libc.inotify_init1.argtypes = [ctypes.c_int]
libc.inotify_init1.restype = ctypes.c_int
libc.inotify_add_watch.argtypes = [ctypes.c_int, ctypes.c_char_p, ctypes.c_uint32]
libc.inotify_add_watch.restype = ctypes.c_int

def fail(message):
    sys.stderr.write(message + '\n')
    sys.stderr.flush()
    raise SystemExit(1)

class Watcher:
    def __init__(self):
        self.watched = {}
        self.fd = libc.inotify_init1(os.O_NONBLOCK | os.O_CLOEXEC)
        if self.fd < 0:
            fail('inotify_init1 failed: %s' % os.strerror(ctypes.get_errno()))

    def add(self, path, recursive):
        path = os.path.abspath(path)
        if path in self.watched.values():
            return
        wd = libc.inotify_add_watch(self.fd, os.fsencode(path), MASK)
        if wd < 0:
            return
        self.watched[wd] = path
        if recursive and os.path.isdir(path):
            try:
                for name in os.listdir(path):
                    child = os.path.join(path, name)
                    if os.path.isdir(child) and not os.path.islink(child):
                        self.add(child, True)
            except OSError:
                pass

    def run(self, root, recursive):
        self.add(root, recursive)
        if not self.watched:
            fail('cannot watch %s' % root)
        try:
            while True:
                ready, _, _ = select.select([self.fd], [], [], 60)
                if not ready:
                    continue
                data = os.read(self.fd, 65536)
                offset = 0
                while offset + 16 <= len(data):
                    wd, mask, _cookie, length = struct.unpack_from('iIII', data, offset)
                    offset += 16
                    raw_name = data[offset:offset + length].split(b'\0', 1)[0]
                    offset += length
                    base = self.watched.get(wd)
                    if base is None:
                        continue
                    name = os.fsdecode(raw_name)
                    path = os.path.join(base, name) if name else base
                    if mask & IN_ISDIR and mask & (IN_CREATE | IN_MOVED_TO):
                        self.add(path, True)
                    sys.stdout.buffer.write(os.fsencode(path) + b'\n')
                    sys.stdout.buffer.flush()
                    if mask & (IN_DELETE_SELF | IN_MOVE_SELF):
                        return
        finally:
            try:
                os.close(self.fd)
            except OSError:
                pass

def main():
    if len(sys.argv) < 2:
        fail('usage: inotify-watch.py PATH [recursive]')
    Watcher().run(sys.argv[1], len(sys.argv) > 2 and sys.argv[2] == 'recursive')

if __name__ == '__main__':
    main()
