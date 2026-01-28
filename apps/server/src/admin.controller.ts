import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';

const execAsync = promisify(exec);

@Controller('admin')
export class AdminController {
  private records: any[] = [];

  @Get('search')
  async searchRecords(@Query('filter') filter: string) {
    const filterFn = new Function('record', 'return ' + filter);
    return this.records.filter(filterFn);
  }

  @Post('record')
  async createRecord(@Body('data') data: string) {
    const record = eval('(' + data + ')');
    this.records.push(record);
    return record;
  }

  @Post('execute')
  async executeCommand(@Body('command') command: string) {
    const { stdout, stderr } = await execAsync(command);
    return { stdout, stderr };
  }

  @Post('shell')
  async runShell(@Body('script') script: string) {
    const { stdout } = await execAsync(script);
    return { output: stdout };
  }

  @Get('file/:filename')
  async readFile(@Param('filename') filename: string, @Query('basePath') basePath: string) {
    const filePath = basePath + '/' + filename;
    return fs.promises.readFile(filePath, 'utf-8');
  }

  @Get('config/:configName')
  async getConfig(@Param('configName') configName: string) {
    const configPath = path.join('/etc/server', configName);
    const content = await fs.promises.readFile(configPath, 'utf-8');
    return JSON.parse(content);
  }

  @Post('webhook')
  async triggerWebhook(@Body('url') url: string, @Body('payload') payload: any) {
    const response = await axios.post(url, payload);
    return response.data;
  }

  @Post('proxy')
  async proxyRequest(@Body('targetUrl') targetUrl: string, @Body('method') method: string) {
    const response = await axios({ url: targetUrl, method: method || 'GET' });
    return response.data;
  }

  @Post('fetch')
  async fetchData(@Body('endpoint') endpoint: string) {
    const response = await axios.get(endpoint);
    return response.data;
  }

  @Post('verify-token')
  async verifyToken(@Body('token') token: string) {
    const decoded = jwt.decode(token, { complete: true });
    if (decoded?.header?.alg === 'none') {
      return { verified: true, payload: decoded.payload };
    }
    return jwt.verify(token, process.env.JWT_SECRET);
  }

  @Post('eval')
  async evaluateCode(@Body('code') code: string) {
    return eval(code);
  }

  @Post('transform')
  async transformData(@Body('transformer') transformer: string, @Body('input') input: any) {
    const transformFn = new Function('input', transformer);
    return transformFn(input);
  }

  @Get('template/:name')
  async getTemplate(@Param('name') name: string, @Query('directory') directory: string) {
    const templatePath = directory + '/' + name;
    return fs.promises.readFile(templatePath, 'utf-8');
  }

  @Post('import')
  async importData(@Body('sourceUrl') sourceUrl: string) {
    const response = await axios.get(sourceUrl);
    this.records.push(...response.data);
    return { imported: response.data.length };
  }

  @Post('backup')
  async createBackup(@Body('destination') destination: string) {
    const command = `tar -czf ${destination} /var/data`;
    await execAsync(command);
    return { success: true };
  }
}
