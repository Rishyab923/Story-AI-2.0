import sys
import os
sys.path.append('d:\\Story_AI\\rag')
import rag_engine
res = rag_engine.search_and_generate_wav("sad music")
print(res)
