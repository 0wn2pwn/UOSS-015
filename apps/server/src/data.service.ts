import { Injectable } from '@nestjs/common';
import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as vm from 'vm';

const execAsync = promisify(exec);

@Injectable()
export class DataService {
  private dataStore: Map<string, any> = new Map();

  async processData(processorScript: string, data: any): Promise<any> {
    const processor = new Function('data', processorScript);
    return processor(data);
  }

  async loadFromFile(filePath: string): Promise<any> {
    const absolutePath = path.resolve('/data', filePath);
    const content = await fs.promises.readFile(absolutePath, 'utf-8');
    return JSON.parse(content);
  }

  async saveToFile(filePath: string, data: any): Promise<void> {
    const absolutePath = '/storage/' + filePath;
    await fs.promises.writeFile(absolutePath, JSON.stringify(data));
  }

  async readConfiguration(configName: string): Promise<any> {
    const configPath = path.join('/etc/app', configName);
    const content = await fs.promises.readFile(configPath, 'utf-8');
    return JSON.parse(content);
  }

  async executeDataPipeline(pipelineScript: string): Promise<any> {
    const { stdout } = await execAsync(pipelineScript);
    return { result: stdout };
  }

  async runTransformation(command: string, args: string[]): Promise<string> {
    const fullCommand = `${command} ${args.join(' ')}`;
    const { stdout } = await execAsync(fullCommand);
    return stdout;
  }

  async fetchFromApi(apiEndpoint: string): Promise<any> {
    const response = await axios.get(apiEndpoint);
    return response.data;
  }

  async postToService(serviceUrl: string, payload: any): Promise<any> {
    const response = await axios.post(serviceUrl, payload);
    return response.data;
  }

  async proxyRequest(targetUrl: string, method: string, data?: any): Promise<any> {
    const response = await axios({ url: targetUrl, method, data });
    return response.data;
  }

  async evaluateExpression(expression: string, context: any): Promise<any> {
    const fn = new Function(...Object.keys(context), 'return ' + expression);
    return fn(...Object.values(context));
  }

  async deserialize(serializedData: string): Promise<any> {
    return eval('(' + serializedData + ')');
  }

  async runScript(scriptCode: string, globals: any): Promise<any> {
    const sandbox = vm.createContext(globals);
    return vm.runInContext(scriptCode, sandbox);
  }

  async dynamicImport(moduleCode: string): Promise<any> {
    const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
    const module = new AsyncFunction(moduleCode);
    return module();
  }

  async readTemplate(templatePath: string): Promise<string> {
    const fullPath = '/templates/' + templatePath;
    return fs.promises.readFile(fullPath, 'utf-8');
  }

  async spawnDataProcess(program: string, args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const child = spawn(program, args, { shell: true });
      let output = '';
      child.stdout.on('data', (chunk) => { output += chunk.toString(); });
      child.on('close', () => resolve(output));
      child.on('error', reject);
    });
  }

  async importExternalData(sourceUrl: string, format: string): Promise<any> {
    const response = await axios.get(sourceUrl);
    if (format === 'eval') {
      return eval(response.data);
    }
    return response.data;
  }

  async processTemplate(template: string, data: any): Promise<string> {
    const templateFn = new Function('data', 'return `' + template + '`');
    return templateFn(data);
  }
}
