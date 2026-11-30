
import argparse
import shutil
import subprocess
from pathlib import Path
from yt_dlp import YoutubeDL

DOWNLOAD_DIR = Path("MP3 Downloads")

PROJECT_DIR = Path(__file__).resolve().parent
MUSIC_DIR = PROJECT_DIR / "public" / "music"


def upload_to_github(mp3_file):
    mp3_file = Path(mp3_file).resolve()

    if not mp3_file.exists():
        print("ERROR: MP3 file not found.")
        return False

    try:
        MUSIC_DIR.mkdir(parents=True, exist_ok=True)

        destination = MUSIC_DIR / mp3_file.name

        # Copy MP3 into the project music directory
        if mp3_file != destination.resolve():
            import shutil
            shutil.copy2(mp3_file, destination)

        relative_path = destination.relative_to(PROJECT_DIR)

        def run_git(*args):
            subprocess.run(
                ["git", *args],
                cwd=PROJECT_DIR,
                check=True
            )

        # Stage the MP3
        run_git("add", str(relative_path))

        # Commit the file
        subprocess.run(
            ["git", "commit", "-m", f"Add music: {mp3_file.name}"],
            cwd=PROJECT_DIR,
            check=False
        )

        # Push to GitHub
        run_git("push", "origin", "HEAD")

        print("\nSUCCESS!")
        print(f"MP3 stored in: {destination}")
        print("Changes pushed to GitHub.")

        return True

    except subprocess.CalledProcessError as error:
        print(f"Git operation failed: {error}")
        return False


def download_mp3(url):

    def after_download(info):
        if info.get("filepath"):
            mp3_file = Path(info["filepath"])
            if mp3_file.suffix.lower() == ".mp3":
                upload_to_github(mp3_file)

    if not shutil.which("ffmpeg"):
        print("ERROR: FFmpeg not found. Install FFmpeg first.")
        return

    DOWNLOAD_DIR.mkdir(exist_ok=True)

    options = {
        "format": "bestaudio/best",
        "outtmpl": str(DOWNLOAD_DIR / "%(title)s.%(ext)s"),
        "noplaylist": True,
        "postprocessors": [{
            "key": "FFmpegExtractAudio",
            "preferredcodec": "mp3",
            "preferredquality": "192",
        }],
        "ignoreerrors": False,
        "post_hooks": [after_download],
    }

    try:
        print(f"\nProcessing: {url}")

        with YoutubeDL(options) as downloader:
            downloader.download([url])

        print("\nFinished processing.")

    except Exception as error:
        print(f"\nDownload failed: {error}")
        print("Check whether the platform permits downloading this content.")

def convert_local_file(file_path):
    source = Path(file_path)

    if not source.is_file():
        print(f"File not found: {source}")
        return

    if not shutil.which("ffmpeg"):
        print("ERROR: FFmpeg not found.")
        return

    DOWNLOAD_DIR.mkdir(exist_ok=True)
    output = DOWNLOAD_DIR / f"{source.stem}.mp3"

    command = [
        "ffmpeg", "-y",
        "-i", str(source),
        "-vn",
        "-codec:a", "libmp3lame",
        "-q:a", "2",
        str(output)
    ]

    try:
        subprocess.run(command, check=True)
        print(f"\nMP3 saved: {output.resolve()}")
        upload_to_github(output)
    except subprocess.CalledProcessError:
        print("Conversion failed.")

def main():
    parser = argparse.ArgumentParser(
        description="Authorized music downloader and MP3 converter"
    )

    parser.add_argument("--url", help="Permitted media download URL")
    parser.add_argument("--input", help="Local audio/video file to convert")

    args = parser.parse_args()

    if args.url:
        download_mp3(args.url)
    elif args.input:
        convert_local_file(args.input)
    else:
        print("MUSIC DOWNLOADER")
        print("----------------")
        url = input("Paste an authorized download URL (or Enter to skip): ").strip()

        if url:
            download_mp3(url)
        else:
            file_path = input("Enter local audio/video file path: ").strip()
            if file_path:
                convert_local_file(file_path)

if __name__ == "__main__":
    main()
