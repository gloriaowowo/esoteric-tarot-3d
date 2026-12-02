#!/usr/bin/env python3
"""Moved to skills/esoteric-tarot-3d/scripts/tarot_engine.py. This stub keeps old commands and MCP configs working."""
import os
import runpy
import sys

TARGET = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                      "skills", "esoteric-tarot-3d", "scripts", "tarot_engine.py")
sys.argv[0] = TARGET
runpy.run_path(TARGET, run_name="__main__")
