#!/usr/bin/env python3
"""Gera sw.js a partir de sw.tpl.js. Rode dentro da pasta do site publicada: python3 mk-sw.py (mude VERSAO a cada atualização)."""
import glob,json,os
VERSAO="v15"
fs=sorted(glob.glob("*.html")+glob.glob("*.js")+glob.glob("*.css"))
fs=[f for f in fs if f not in("sw.js","sw.tpl.js")]+["manifest.webmanifest"]+(["search-index.json"] if os.path.exists("search-index.json") else [])+sorted(glob.glob("icon-*.png"))
t=open("sw.tpl.js",encoding="utf-8").read().replace("__VERSION__",VERSAO).replace("__FILES__",json.dumps(fs))
open("sw.js","w",encoding="utf-8").write(t);print(VERSAO,len(fs),"arquivos")
