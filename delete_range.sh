#!/bin/bash
firstline=890
for i in {890..990}; do
    history -d $firstline 2>/dev/null
done
