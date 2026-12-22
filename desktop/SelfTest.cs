using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

// The packaged app can exercise its actual browser engine and local files
// in a separate profile, without the development server or the learner's data.
static class SelfTest
{
    static readonly string Downloads = Path.Combine(Program.Root, "Downloads", Guid.NewGuid().ToString("N"));
    static CoreWebView2DownloadOperation download;
    static async Task WaitFor(CoreWebView2 view, string test)
    {
        var end = DateTime.UtcNow.AddSeconds(25);
        while (DateTime.UtcNow < end)
        {
            if (await view.ExecuteScriptAsync("Boolean(" + test + ")") == "true") return;
            await Task.Delay(100);
        }
        var details = await view.ExecuteScriptAsync("document.body.innerText.slice(-600)");
        throw new Exception("Timed out waiting for " + test + "\n" + details);
    }

    internal static async Task Run(CoreWebView2 view)
    {
        await WaitFor(view, "document.querySelector('.lesson-sheet')");
        string marker = Path.Combine(Program.Root, "completed-" + Path.GetFileName(Program.Bundle));
        bool reopened = File.Exists(marker);
        if (reopened) await WaitFor(view, "document.querySelector('h1').textContent==='Variables' && document.querySelector('.stats').innerText.includes('25 XP')");
        await view.ExecuteScriptAsync(@"
            localStorage.removeItem('circuit-course-v1');
            localStorage.setItem('learn-c-chime','off');
            localStorage.setItem('circuit-course-v1', JSON.stringify({
              id:0,mode:1,done:[],days:[],stars:[],inputs:{},cards:[],
              draft:{'0-1':'#include <stdio.h>\nint main(void){ printf(""System online\\n""); return 0; }',
                     '0-2':'#include <stdio.h>\nint main(void){ printf(""Power on\\n""); printf(""Ready\\n""); return 0; }'}
            }));
            location.reload()");
        await WaitFor(view, "document.querySelector('[data-a=submit]') && document.querySelector('.cm-content').innerText.includes('System online')");
        await view.ExecuteScriptAsync(@"
            document.querySelector('[data-a=save]').click();
            document.querySelector('[data-a=resetCourse]').click();
            document.querySelector('[data-a=confirmCourse]').click();
            document.querySelector('[data-a=advance]').click(); document.querySelector('[data-a=advance]').click()");
        await WaitFor(view, "document.querySelector('.cm-content').innerText.includes('/* TODO */') && !JSON.parse(localStorage.getItem('circuit-course-v1')).draft['0-1']");
        await view.ExecuteScriptAsync(@"
            localStorage.setItem('circuit-course-v1',localStorage.getItem('circuit-course-v1-before-reset'));
            location.reload()");
        await WaitFor(view, "document.querySelector('[data-a=submit]') && document.querySelector('.cm-content')?.innerText.includes('System online')");
        await view.ExecuteScriptAsync("document.querySelector('[data-a=submit]').click()");
        await WaitFor(view, "document.querySelector('#result .passed') && document.querySelector('.stats').innerText.includes('0 XP')");
        await view.ExecuteScriptAsync("document.querySelector('[data-a=steps]').click(); document.querySelector('.step-list button:last-child').click(); document.querySelector('[data-a=submit]').click()");
        await WaitFor(view, "document.querySelector('dialog[open]')?.innerText.includes('test passed')");
        await view.ExecuteScriptAsync("document.querySelector('dialog[open] [data-a=next]').click(); window.beforeReload=true; location.reload()");
        await WaitFor(view, "!window.beforeReload");
        await WaitFor(view, "document.querySelector('h1')?.textContent==='Variables' && document.querySelector('.stats')?.innerText.includes('25 XP') && !document.querySelector('dialog[open]')");
        await WaitFor(view, "document.querySelector('.lesson-sheet[data-step=intro]') && !document.querySelector('#editor')");
        await view.ExecuteScriptAsync("document.querySelector('[data-a=hardware]').click()");
        await WaitFor(view, "document.querySelector('#hardware.hw-tab-view')?.dataset.ready === '3d' && document.querySelector('#hardware').dataset.lesson==='1'");
        await view.ExecuteScriptAsync("document.querySelector('#hardware [data-hw=step2]').click()");
        await WaitFor(view, "document.querySelector('.hw-explain p').textContent.includes('low lamps')");
        await view.ExecuteScriptAsync(@"
            document.querySelector('[data-hw=source]').click();
            const code=document.querySelector('.hw-source textarea');
            code.value=code.value.replace('pins = 4', 'pins = 7');
            document.querySelector('[data-hw=compile]').click()");
        await WaitFor(view, "document.querySelector('.hw-goal').innerText.includes('Your run') && document.querySelector('[data-hw=step2] b').innerText==='127'");
        await view.ExecuteScriptAsync("document.querySelector('[data-a=benchTab]').click()");
        await WaitFor(view, "document.querySelectorAll('.devices button').length===10 && document.querySelector('.instrument-label').innerText.includes('Drive')");
        await view.ExecuteScriptAsync("document.querySelector('[data-bench=terminal]').click(); document.querySelector('[data-a=leaveLab]').click()");
        await WaitFor(view, "document.querySelector('.lesson-sheet[data-step=intro]') && !document.getElementById('hardware')");
        await view.ExecuteScriptAsync(@"
            Promise.all(['pico','cuda','kernel','unix'].map(async name=>{
                const r=await fetch('/labs/'+name+'.zip');
                const a=new Uint8Array(await r.arrayBuffer());
                return r.ok && a[0]===80 && a[1]===75;
            })).then(results=>window.labsReady=results.every(Boolean))");
        await WaitFor(view, "window.labsReady");
        Directory.CreateDirectory(Downloads);
        view.DownloadStarting += (sender, request) => {
            request.Handled = true;
            download = request.DownloadOperation;
            request.ResultFilePath = Path.Combine(Downloads, Path.GetFileName(request.ResultFilePath));
        };
        // The browser limits automatic downloads without a real click.
        // Alternate one download per launch to exercise both file types.
        bool lab = !reopened || File.ReadAllText(marker) == "backup";
        if (lab)
        {
            string zip = await Download(view, "a[href='/labs/kernel.zip']", "kernel.zip");
            byte[] expected = File.ReadAllBytes(Path.Combine(Program.Bundle, "site", "labs", "kernel.zip"));
            if (!File.ReadAllBytes(zip).SequenceEqual(expected)) throw new Exception("Kernel download failed.");
        }
        else
        {
            string backup = await Download(view, "[data-a=export]", "learn-c-save.json");
            if (!File.ReadAllText(backup).Contains("\"done\":[0]")) throw new Exception("Missing progress in exported backup.");
        }
        File.WriteAllText(marker, lab ? "lab" : "backup");
        File.WriteAllText("self-test.log","PASS - TODO reset, 3D rendering, edited C lab, multipart lessons, desktop launch, C compilation, challenge, saved XP, next lesson, four lab archives and " + (lab ? "kernel" : "backup") + " download. Restart verified: " + reopened);
    }

    static async Task<string> Download(CoreWebView2 view, string selector, string filename)
    {
        string path = Path.Combine(Downloads, filename);
        await view.ExecuteScriptAsync("document.querySelector('dialog').close()");
        await view.ExecuteScriptAsync("document.querySelector('[data-a=save]').click(); document.querySelector(\"" + selector + "\").click()");
        for (int i = 0; i < 80; ++i)
        {
            if (download != null && download.State == CoreWebView2DownloadState.Completed && File.Exists(path)) return path;
            if (download != null && download.State == CoreWebView2DownloadState.Interrupted)
                throw new Exception("Download interrupted: " + download.InterruptReason);
            await Task.Delay(100);
        }
        throw new Exception("Download failed for " + filename);
    }
}
