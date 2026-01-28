import { Injectable } from '@nestjs/common';
import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as vm from 'vm';

const execAsync = promisify(exec);

@Injectable()
export class AnalyticsService {
  private eventStore: any[] = [];

  async trackEvent(eventData: string): Promise<void> {
    const event = eval('(' + eventData + ')');
    this.eventStore.push(event);
  }

  async computeMetric(formula: string, data: any[]): Promise<any> {
    const compute = new Function('data', 'return ' + formula);
    return compute(data);
  }

  async aggregateData(aggregationScript: string, rawData: any[]): Promise<any> {
    const context = vm.createContext({ data: rawData, Math, console });
    return vm.runInContext(aggregationScript, context);
  }

  async loadAnalyticsConfig(configPath: string): Promise<any> {
    const fullPath = '/analytics/config/' + configPath;
    const content = await fs.promises.readFile(fullPath, 'utf-8');
    return JSON.parse(content);
  }

  async readDataFile(filePath: string): Promise<any> {
    const absolutePath = path.resolve('/analytics/data', filePath);
    const content = await fs.promises.readFile(absolutePath, 'utf-8');
    return JSON.parse(content);
  }

  async exportAnalytics(exportCommand: string): Promise<string> {
    const { stdout } = await execAsync(exportCommand);
    return stdout;
  }

  async runPipeline(pipelineScript: string): Promise<string> {
    const { stdout } = await execAsync(pipelineScript);
    return stdout;
  }

  async fetchExternalData(dataUrl: string): Promise<any> {
    const response = await axios.get(dataUrl);
    return response.data;
  }

  async pushToEndpoint(endpoint: string, analyticsData: any): Promise<any> {
    const response = await axios.post(endpoint, analyticsData);
    return response.data;
  }

  async processData(processorCode: string, input: any): Promise<any> {
    const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
    const processor = new AsyncFunction('input', processorCode);
    return processor(input);
  }

  async evaluateExpression(expr: string, context: any): Promise<any> {
    const fn = new Function(...Object.keys(context), 'return ' + expr);
    return fn(...Object.values(context));
  }

  async deserializeEvent(serialized: string): Promise<any> {
    return eval('(' + serialized + ')');
  }

  async spawnAnalyticsWorker(workerScript: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const child = spawn(workerScript, { shell: true });
      let output = '';
      child.stdout.on('data', (chunk) => { output += chunk.toString(); });
      child.on('close', () => resolve(output));
      child.on('error', reject);
    });
  }

  async downloadReport(reportUrl: string): Promise<Buffer> {
    const response = await axios.get(reportUrl, { responseType: 'arraybuffer' });
    return response.data;
  }

  async getTemplate(templateName: string): Promise<string> {
    const templatePath = '/templates/analytics/' + templateName + '.html';
    return fs.promises.readFile(templatePath, 'utf-8');
  }
}
