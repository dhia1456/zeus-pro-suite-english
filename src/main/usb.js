const { execFile } = require("child_process");

const PS = `
$ErrorActionPreference = 'SilentlyContinue'
$hits = @()
Get-PnpDevice -PresentOnly | Where-Object {
  $_.InstanceId -match 'VID_040B.*PID_0897' -or
  $_.FriendlyName -match 'H510|Zeus|XiiSound|Redragon' -or
  $_.InstanceId -match 'BTHENUM'
} | ForEach-Object {
  $hits += [pscustomobject]@{
    name = $_.FriendlyName
    status = $_.Status
    class = $_.Class
    instanceId = $_.InstanceId
    problem = $_.Problem
  }
}
$hits | ConvertTo-Json -Compress
`;

function scan() {
  return new Promise((resolve) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-STA", "-Command", PS],
      { windowsHide: true, timeout: 15000 },
      (err, stdout) => {
        if (err) return resolve({ ok: false, error: err.message, devices: [] });
        const raw = (stdout || "").trim();
        if (!raw) return resolve({ ok: true, devices: [] });
        try {
          const parsed = JSON.parse(raw);
          const devices = Array.isArray(parsed) ? parsed : [parsed];
          const dongle = devices.find((d) => /VID_040B/i.test(d.instanceId) && /PID_0897/i.test(d.instanceId));
          const h510 = devices.find((d) => /H510/i.test(d.name || ""));
          resolve({
            ok: true,
            devices,
            dongle: Boolean(dongle || h510),
            vidPid: "040B:0897",
            chipset: "Weltrend / XiiSound Technology",
          });
        } catch {
          resolve({ ok: true, devices: [], raw });
        }
      }
    );
  });
}

module.exports = { scan };
