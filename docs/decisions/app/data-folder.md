# Data folder

The data folder (`huntera-multiview`) holds the logins of all slots, and Chromium derives the
cookie encryption key from the package name. Changing either one logs out every slot, so both
stay the same whatever the app is called. `--user-data-dir` still wins, for test copies.
