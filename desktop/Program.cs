using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Learn C")]
[assembly: AssemblyProduct("Learn C")]
[assembly: AssemblyDescription("Interactive C and systems programming course")]
[assembly: AssemblyVersion("1.0.0.0")]

static class Program
{
    internal static bool Testing;
    internal static string Root, Bundle;
    private static readonly Assembly App = Assembly.GetExecutingAssembly();

    [STAThread]
    static int Main(string[] args)
    {
        Testing = args.Length == 1 && args[0] == "--self-test";
        Root = Testing ? Path.Combine(Environment.CurrentDirectory, "test-profile")
            : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "LearnC");
        Bundle = Path.Combine(Root, "Course", App.ManifestModule.ModuleVersionId.ToString("N"));
        bool first;
        using (var instance = new Mutex(true, Testing ? @"Local\LearnC.Test" : @"Local\LearnC.Desktop", out first))
        {
            if (!first) return ActivateExisting();
            try
            {
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                PrepareBundle();
                AppDomain.CurrentDomain.AssemblyResolve += ResolveWebView;
                RunWindow();
            }
            catch (Exception error) { Fail(error); }
            return Environment.ExitCode;
        }
    }

    // Keep the SDK and site separate so the web view only sees course files.
    // A new build has its own asset directory and reuses the existing profile.
    static void PrepareBundle()
    {
        foreach (string name in App.GetManifestResourceNames())
        {
            string target = Path.Combine(Bundle, name.Replace('/', Path.DirectorySeparatorChar));
            using (Stream src = App.GetManifestResourceStream(name))
            {
                if (File.Exists(target) && new FileInfo(target).Length == src.Length) continue;
                Directory.CreateDirectory(Path.GetDirectoryName(target));
                using (Stream dest = File.Create(target)) src.CopyTo(dest);
            }
        }
    }

    static Assembly ResolveWebView(object sender, ResolveEventArgs args)
    {
        string name = new AssemblyName(args.Name).Name;
        if (name != "Microsoft.Web.WebView2.Core" && name != "Microsoft.Web.WebView2.WinForms") return null;
        return Assembly.LoadFrom(Path.Combine(Bundle, name + ".dll"));
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    static void RunWindow()
    {
        CoreWebView2Environment.SetLoaderDllFolderPath(Bundle);
        using (var window = new CourseWindow()) Application.Run(window);
    }

    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr handle);
    [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr handle, int command);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr handle);
    static int ActivateExisting()
    {
        if (Testing) return 2;
        var current = Process.GetCurrentProcess();
        foreach (var other in Process.GetProcessesByName(current.ProcessName))
        {
            if (other.Id == current.Id || other.SessionId != current.SessionId) continue;
            IntPtr hwnd = other.MainWindowHandle;
            if (hwnd == IntPtr.Zero || other.MainWindowTitle != "Learn C") continue;
            if (IsIconic(hwnd)) ShowWindowAsync(hwnd, 9);
            SetForegroundWindow(hwnd);
            break;
        }
        return 0;
    }

    internal static void Fail(Exception error)
    {
        Environment.ExitCode = 1;
        if (Testing) File.WriteAllText("self-test.log", error.ToString());
        else MessageBox.Show("Learn C couldn't start. Check that Microsoft Edge WebView2 Runtime is installed.\n\n"
            + error.GetBaseException().Message, "Learn C", MessageBoxButtons.OK, MessageBoxIcon.Error);
    }
}

sealed class CourseWindow : Form
{
    const string Host = "learn-c.example";
    const string Origin = "https://" + Host + "/";
    readonly WebView2 browser = new WebView2();

    internal CourseWindow()
    {
        Text = "Learn C";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        MinimumSize = new Size(620, 480);
        var area = Screen.PrimaryScreen.WorkingArea;
        Size = new Size(Math.Min(1440, area.Width), Math.Min(980, area.Height));
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Color.FromArgb(13, 16, 23);
        browser.DefaultBackgroundColor = BackColor;
        browser.Dock = DockStyle.Fill;
        browser.AllowExternalDrop = false;
        Controls.Add(browser);
        if (Program.Testing) { ShowInTaskbar = false; Opacity = 0; }
    }

    protected override async void OnShown(EventArgs e)
    {
        base.OnShown(e);
        try
        {
            string profile = Path.Combine(Program.Root, "Profile");
            var env = await CoreWebView2Environment.CreateAsync(null, profile);
            if (IsDisposed) return;
            await browser.EnsureCoreWebView2Async(env);
            if (IsDisposed) return;
            var view = browser.CoreWebView2;
            view.SetVirtualHostNameToFolderMapping(Host, Path.Combine(Program.Bundle, "site"),
                CoreWebView2HostResourceAccessKind.Deny);
            view.Settings.IsStatusBarEnabled = false;
            view.Settings.AreHostObjectsAllowed = false;
            view.Settings.IsWebMessageEnabled = false;
            view.NavigationStarting += (s, nav) => {
                if (!nav.Uri.StartsWith(Origin, StringComparison.OrdinalIgnoreCase)) nav.Cancel = true;
            };
            view.NewWindowRequested += (s, request) => request.Handled = true;
            view.Navigate(Origin + "index.html");
            if (Program.Testing)
            {
                await SelfTest.Run(view);
                Close();
            }
        }
        catch (Exception error)
        {
            if (!IsDisposed) { Program.Fail(error); Close(); }
        }
    }
}
