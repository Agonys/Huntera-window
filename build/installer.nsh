!include "getProcessInfo.nsh"
Var pid

; Wine lacks the tools of this check, so it always finds the app running.
!macro customCheckAppRunning
  System::Call 'kernel32::GetModuleHandle(t "ntdll.dll") p .r8'
  System::Call 'kernel32::GetProcAddress(p r8, m "wine_get_version") p .r9'

  ${if} $9 == 0
    !insertmacro IS_POWERSHELL_AVAILABLE
    !insertmacro _CHECK_APP_RUNNING
  ${endIf}
!macroend
