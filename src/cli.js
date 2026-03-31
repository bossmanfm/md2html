const { Command } = require('commander');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const program = new Command();

const defaultTemplate = (title, content) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
      line-height: 1.6;
      color: #333;
    }
    h1, h2, h3 { color: #2c3e50; }
    code {
      background: #f4f4f4;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Monaco', monospace;
    }
    pre {
      background: #f4f4f4;
      padding: 16px;
      border-radius: 5px;
      overflow-x: auto;
    }
    blockquote {
      border-left: 4px solid #ddd;
      margin: 0;
      padding-left: 16px;
      color: #666;
    }
    a { color: #3498db; }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }
    th { background: #f4f4f4; }
  </style>
</head>
<body>
${content}
</body>
</html>`;

program
  .name('md2html')
  .description('Markdown to HTML converter')
  .version('1.0.0');

program
  .command('convert <file>')
  .description('Convert markdown file to HTML')
  .option('-o, --output <file>', 'Output file')
  .option('--no-template', 'Output raw HTML without template')
  .action(async (file, options) => {
    try {
      const inputPath = path.resolve(file);
      const markdown = fs.readFileSync(inputPath, 'utf8');
      const html = marked(markdown);

      const output = options.template
        ? defaultTemplate(path.basename(file, '.md'), html)
        : html;

      const outputPath = options.output || file.replace('.md', '.html');
      fs.writeFileSync(outputPath, output);

      console.log(chalk.green(`✅ Converted: ${path.basename(outputPath)}`));
    } catch (error) {
      console.log(chalk.red(`❌ Error: ${error.message}`));
    }
  });

program
  .command('watch <file>')
  .description('Watch markdown file and auto-convert')
  .option('-o, --output <file>', 'Output file')
  .action(async (file, options) => {
    try {
      const inputPath = path.resolve(file);
      const outputPath = options.output || file.replace('.md', '.html');

      console.log(chalk.cyan(`👀 Watching ${file}...`));
      console.log(chalk.gray('Press Ctrl+C to stop\n'));

      const convert = () => {
        try {
          const markdown = fs.readFileSync(inputPath, 'utf8');
          const html = marked(markdown);
          const output = defaultTemplate(path.basename(file, '.md'), html);
          fs.writeFileSync(outputPath, output);
          console.log(chalk.green(`✅ Updated: ${new Date().toLocaleTimeString()}`));
        } catch (err) {
          console.log(chalk.red(`❌ Error: ${err.message}`));
        }
      };

      convert();
      fs.watchFile(inputPath, convert);
    } catch (error) {
      console.log(chalk.red(`❌ Error: ${error.message}`));
    }
  });

program
  .command('batch <dir>')
  .description('Convert all markdown files in directory')
  .option('-o, --output <dir>', 'Output directory', 'dist')
  .action(async (dir, options) => {
    try {
      const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));

      if (files.length === 0) {
        console.log(chalk.gray('No markdown files found'));
        return;
      }

      fs.mkdirSync(options.output, { recursive: true });
      console.log(chalk.cyan(`📦 Converting ${files.length} files...\n`));

      for (const file of files) {
        const inputPath = path.join(dir, file);
        const outputPath = path.join(options.output, file.replace('.md', '.html'));

        const markdown = fs.readFileSync(inputPath, 'utf8');
        const html = marked(markdown);
        const output = defaultTemplate(file.replace('.md', ''), html);

        fs.writeFileSync(outputPath, output);
        console.log(chalk.green(`✓ ${file} → ${path.basename(outputPath)}`));
      }

      console.log(chalk.cyan(`\n✅ Done! Output: ${options.output}/`));
    } catch (error) {
      console.log(chalk.red(`❌ Error: ${error.message}`));
    }
  });

program.parse();
