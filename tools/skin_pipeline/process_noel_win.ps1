Add-Type -AssemblyName System.Drawing

$csharp = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class SkinProcessor
{
    public static void Process(
        string inputPath,
        string outputPath,
        int targetW,
        int targetH,
        string align,
        int whiteThreshold = 238,
        int feather = 22)
    {
        using (var srcRaw = new Bitmap(inputPath))
        using (var bmp = new Bitmap(srcRaw.Width, srcRaw.Height, PixelFormat.Format32bppArgb))
        {
            using (var g = Graphics.FromImage(bmp))
            {
                g.DrawImage(srcRaw, 0, 0, srcRaw.Width, srcRaw.Height);
            }

            int w = bmp.Width;
            int h = bmp.Height;
            var rect = new Rectangle(0, 0, w, h);
            var data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int bytes = Math.Abs(data.Stride) * h;
            byte[] buf = new byte[bytes];
            Marshal.Copy(data.Scan0, buf, 0, bytes);
            int stride = data.Stride;

            bool[] isNearWhite = new bool[w * h];
            byte[] minC = new byte[w * h];

            for (int y = 0; y < h; y++)
            {
                int row = y * stride;
                for (int x = 0; x < w; x++)
                {
                    int idx = row + x * 4;
                    byte b = buf[idx];
                    byte gVal = buf[idx + 1];
                    byte r = buf[idx + 2];
                    byte mn = Math.Min(r, Math.Min(gVal, b));
                    byte mx = Math.Max(r, Math.Max(gVal, b));
                    int p = y * w + x;
                    minC[p] = mn;
                    isNearWhite[p] = (mn >= whiteThreshold - feather) && ((mx - mn) <= 28);
                }
            }

            // Flood-fill from all 4 image edges so interior white details are 100% preserved
            bool[] visited = new bool[w * h];
            var queue = new Queue<int>();

            Action<int, int> enqueue = (x, y) =>
            {
                int p = y * w + x;
                if (!visited[p] && isNearWhite[p])
                {
                    visited[p] = true;
                    queue.Enqueue(p);
                }
            };

            for (int x = 0; x < w; x++) { enqueue(x, 0); enqueue(x, h - 1); }
            for (int y = 0; y < h; y++) { enqueue(0, y); enqueue(w - 1, y); }

            while (queue.Count > 0)
            {
                int p = queue.Dequeue();
                int x = p % w;
                int y = p / w;
                if (x > 0) enqueue(x - 1, y);
                if (x < w - 1) enqueue(x + 1, y);
                if (y > 0) enqueue(x, y - 1);
                if (y < h - 1) enqueue(x, y + 1);
            }

            int minX = w, minY = h, maxX = -1, maxY = -1;

            for (int y = 0; y < h; y++)
            {
                int row = y * stride;
                for (int x = 0; x < w; x++)
                {
                    int p = y * w + x;
                    int idx = row + x * 4;
                    if (visited[p])
                    {
                        byte mn = minC[p];
                        if (mn >= whiteThreshold)
                        {
                            buf[idx + 3] = 0;
                        }
                        else
                        {
                            float ratio = Math.Max(0f, Math.Min(1f, (float)(whiteThreshold - mn) / Math.Max(feather, 1)));
                            byte newA = (byte)(ratio * 255f * 0.72f);
                            buf[idx + 3] = newA;
                            // Warm brown defringe (#7c6254)
                            buf[idx]     = (byte)(buf[idx] * 0.55f + 84f * 0.45f);
                            buf[idx + 1] = (byte)(buf[idx + 1] * 0.55f + 98f * 0.45f);
                            buf[idx + 2] = (byte)(buf[idx + 2] * 0.55f + 124f * 0.45f);
                        }
                    }

                    if (buf[idx + 3] >= 16)
                    {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }

            Marshal.Copy(buf, 0, data.Scan0, bytes);
            bmp.UnlockBits(data);

            if (maxX < minX || maxY < minY)
            {
                minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
            }

            int cropW = maxX - minX + 1;
            int cropH = maxY - minY + 1;

            int padX = (int)Math.Round(targetW * 0.025);
            int padY = (int)Math.Round(targetH * 0.025);
            int availW = Math.Max(1, targetW - padX * 2);
            int availH = Math.Max(1, targetH - padY * 2);

            float scale = Math.Min((float)availW / cropW, (float)availH / cropH);
            int drawW = Math.Max(1, (int)Math.Round(cropW * scale));
            int drawH = Math.Max(1, (int)Math.Round(cropH * scale));

            int drawX = (targetW - drawW) / 2;
            int drawY = (align == "bottom") ? (targetH - drawH - padY) : ((targetH - drawH) / 2);

            using (var canvas = new Bitmap(targetW, targetH, PixelFormat.Format32bppArgb))
            using (var g = Graphics.FromImage(canvas))
            {
                g.Clear(Color.Transparent);
                g.InterpolationMode = InterpolationMode.HighQualityBicubic;
                g.SmoothingMode = SmoothingMode.HighQuality;
                g.PixelOffsetMode = PixelOffsetMode.HighQuality;
                g.CompositingQuality = CompositingQuality.HighQuality;

                var destRect = new Rectangle(drawX, drawY, drawW, drawH);
                var srcRect = new Rectangle(minX, minY, cropW, cropH);
                g.DrawImage(bmp, destRect, srcRect, GraphicsUnit.Pixel);

                System.IO.Directory.CreateDirectory(System.IO.Path.GetDirectoryName(outputPath));
                canvas.Save(outputPath, ImageFormat.Png);
            }
        }
    }
}
"@

Add-Type -TypeDefinition $csharp -ReferencedAssemblies System.Drawing

$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$samples = Join-Path $PSScriptRoot "samples"

$jobs = @(
    @{ in = "male_noel_reindeer_raw.jpg";    out = "client\public\outfits\male_noel_reindeer.png";           w = 512; h = 712; align = "bottom" },
    @{ in = "female_noel_reindeer_raw.jpg";  out = "client\public\outfits\female_noel_reindeer.png";         w = 512; h = 712; align = "bottom" },
    @{ in = "him_noel_raw.jpg";              out = "client\public\assets\pets\him_noel.png";                 w = 256; h = 256; align = "bottom" },
    @{ in = "xi_noel_raw.jpg";               out = "client\public\assets\pets\xi_noel.png";                  w = 256; h = 256; align = "bottom" },
    @{ in = "sofa_base_noel_raw.jpg";        out = "client\public\assets\furniture\sofa_base_noel.png";      w = 336; h = 184; align = "bottom" },
    @{ in = "round_rug_base_noel_raw.jpg";   out = "client\public\assets\furniture\round_rug_base_noel.png"; w = 368; h = 176; align = "center" },
    @{ in = "pet_bed_base_noel_raw.jpg";     out = "client\public\assets\furniture\pet_bed_base_noel.png";   w = 224; h = 148; align = "bottom" },
    @{ in = "giant_xmas_tree_noel_raw.jpg";  out = "client\public\assets\furniture\mini_xmas_tree_noel.png"; w = 384; h = 472; align = "bottom" }
)

foreach ($j in $jobs) {
    $inFile = Join-Path $samples $j.in
    $outFile = Join-Path $root $j.out
    [SkinProcessor]::Process($inFile, $outFile, $j.w, $j.h, $j.align)
    $kb = [math]::Round((Get-Item $outFile).Length / 1KB, 1)
    Write-Host "[OK] $($j.out) ($($j.w)x$($j.h), $($j.align)) - ${kb} KB"
}
