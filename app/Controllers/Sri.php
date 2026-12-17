<?php
namespace App\Controllers;
use App\Services\SriEngine;
class Sri extends BaseController {
    public function index() { return redirect()->to(base_url('sri/index.html')); }
    private function reply(array $data, int $status=200) { return $this->response->setHeader('Cache-Control','no-store')->setStatusCode($status)->setJSON($data); }
    private function token(): string { if (!session()->has('sri_csrf')) session()->set('sri_csrf',bin2hex(random_bytes(32))); return session()->get('sri_csrf'); }
    private function valid(): bool { return hash_equals($this->token(),$this->request->getHeaderLine('X-SRI-CSRF')); }
    public function sessionInfo() { return $this->reply(['authenticated'=>(bool)session()->get('sri_auth'),'csrf'=>$this->token()]); }
    public function login() {
        if (!$this->valid()) return $this->reply(['error'=>'Invalid CSRF token'],403);
        $hash=(string)env('sri.passwordHash',''); $data=$this->request->getJSON(true) ?? [];
        $limiter=\Config\Services::throttler();
        if (!$limiter->check('sri-login-'.hash('sha256',$this->request->getIPAddress()),5,60)) return $this->reply(['error'=>'Try again in one minute'],429);
        if (!$hash || !is_string($data['password']??null) || !password_verify($data['password'],$hash)) return $this->reply(['error'=>'Invalid password or setup incomplete'],401);
        session()->regenerate(true); session()->set(['sri_auth'=>true,'sri_csrf'=>bin2hex(random_bytes(32))]); return $this->sessionInfo();
    }
    private function authorized(): bool { return session()->get('sri_auth') && $this->valid(); }
    public function logout() { if (!$this->authorized()) return $this->reply(['error'=>'Unauthorized'],403); session()->destroy(); return $this->reply(['ok'=>true]); }
    public function chat() {
        if (!$this->authorized()) return $this->reply(['error'=>'Unauthorized'],403);
        $d=$this->request->getJSON(true)??[]; $m=$d['message']??null;
        if (!is_string($m)||trim($m)===''||mb_strlen($m)>2000) return $this->reply(['error'=>'Enter 1–2000 characters'],422);
        if (!\Config\Services::throttler()->check('sri-chat-'.session_id(),20,60)) return $this->reply(['error'=>'Rate limit reached'],429);
        try { return $this->reply((new SriEngine())->run(trim($m),($d['cloud']??false)===true)); } catch (\Throwable $e) { log_message('error','SRI command failed: '.get_class($e)); return $this->reply(['error'=>'Command failed. Check database and server configuration.'],503); }
    }
    public function deleteMemory() { if (!$this->authorized()) return $this->reply(['error'=>'Unauthorized'],403); $d=$this->request->getJSON(true)??[]; $id=filter_var($d['id']??null,FILTER_VALIDATE_INT); if (!$id||$id<1) return $this->reply(['error'=>'Invalid ID'],422); db_connect()->table('memories')->where('id',$id)->delete(); return $this->reply(['ok'=>true]); }
}
