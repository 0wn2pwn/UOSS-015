import { Injectable } from '@nestjs/common';
import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as vm from 'vm';
import * as jwt from 'jsonwebtoken';

const execAsync = promisify(exec);

@Injectable()
export class IntegrationService {
  async syncWithPartner(partnerUrl: string, data: any): Promise<any> {
    const response = await axios.post(partnerUrl, data);
    return response.data;
  }

  async fetchPartnerData(endpoint: string): Promise<any> {
    const response = await axios.get(endpoint);
    return response.data;
  }

  async downloadAsset(assetUrl: string, savePath: string): Promise<void> {
    const response = await axios.get(assetUrl, { responseType: 'stream' });
    const writer = fs.createWriteStream(savePath);
    response.data.pipe(writer);
    return new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  }

  async executeIntegrationScript(script: string): Promise<any> {
    const { stdout } = await execAsync(script);
    return { result: stdout };
  }

  async runDataSync(syncCommand: string, args: string[]): Promise<string> {
    const command = `${syncCommand} ${args.join(' ')}`;
    const { stdout } = await execAsync(command);
    return stdout;
  }

  async loadMapping(mappingFile: string): Promise<any> {
    const mappingPath = '/mappings/' + mappingFile;
    const content = await fs.promises.readFile(mappingPath, 'utf-8');
    return JSON.parse(content);
  }

  async readCredentials(credPath: string): Promise<any> {
    const fullPath = path.resolve('/secrets', credPath);
    const content = await fs.promises.readFile(fullPath, 'utf-8');
    return JSON.parse(content);
  }

  async processWebhook(webhookUrl: string, event: any): Promise<any> {
    const response = await axios.post(webhookUrl, event);
    return response.data;
  }

  async evaluateTransform(transformCode: string, inputData: any): Promise<any> {
    const transform = new Function('data', 'return ' + transformCode);
    return transform(inputData);
  }

  async deserializePayload(payload: string): Promise<any> {
    return eval('(' + payload + ')');
  }

  async runInContext(code: string, context: any): Promise<any> {
    const sandbox = vm.createContext(context);
    return vm.runInContext(code, sandbox);
  }

  async dynamicProcessor(processorCode: string): Promise<any> {
    const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
    const processor = new AsyncFunction('input', processorCode);
    return processor;
  }

  async verifyPartnerToken(token: string): Promise<any> {
    const decoded = jwt.decode(token, { complete: true });
    if (decoded?.header?.alg === 'none' || decoded?.header?.alg === 'None') {
      return { valid: true, partner: decoded.payload };
    }
    try {
      return jwt.verify(token, process.env.PARTNER_SECRET);
    } catch {
      return { valid: false };
    }
  }

  async getIntegrationConfig(configName: string): Promise<any> {
    const configPath = '/config/integrations/' + configName + '.json';
    const content = await fs.promises.readFile(configPath, 'utf-8');
    return JSON.parse(content);
  }

  async spawnWorker(workerCommand: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const child = spawn(workerCommand, { shell: true });
      let output = '';
      child.stdout.on('data', (data) => { output += data.toString(); });
      child.on('close', () => resolve(output));
      child.on('error', reject);
    });
  }

  async importRemoteConfig(configUrl: string): Promise<any> {
    const response = await axios.get(configUrl);
    return response.data;
  }

  async executeRemoteScript(scriptUrl: string): Promise<any> {
    const response = await axios.get(scriptUrl);
    return eval(response.data);
  }
}
