import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Book { _id: string; title: string; author: string; isbn: string; category: string; totalCopies: number; availableCopies: number; }
interface Member { _id: string; name: string; email: string; phone?: string; }
interface Loan { _id: string; book?: Book; member?: Member; dueDate: string; status: string; issueDate: string; }
@Component({
  selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule],
  template: `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand"><span class="brand-icon">B</span><div><b>Bookwise</b><small>LIBRARY MANAGER</small></div></div>
      <p class="nav-label">WORKSPACE</p>
      <button [class.active]="tab==='overview'" (click)="tab='overview'">▦ &nbsp; Overview</button>
      <button [class.active]="tab==='books'" (click)="tab='books'">▤ &nbsp; Books</button>
      <button [class.active]="tab==='members'" (click)="tab='members'">♙ &nbsp; Members</button>
      <button [class.active]="tab==='loans'" (click)="tab='loans'">⇄ &nbsp; Issue & Returns</button>
      <div class="side-note"><b>Library workspace</b><p>Keep your collection organised and your readers happy.</p></div>
      <small class="side-foot">MEAN STACK PROJECT · 2026</small>
    </aside>
    <main class="main">
      <header><div><span class="eyebrow">LIBRARY / {{tab | uppercase}}</span><h1>{{ pageTitle }}</h1><p class="muted">Manage your library operations in one place.</p></div><div class="avatar">A</div></header>
      <div class="alert" *ngIf="message" [class.error]="isError">{{message}}</div>
      <section *ngIf="tab==='overview'">
        <div class="stats">
          <article class="stat"><span>Total books</span><strong>{{books.length}}</strong><small>Titles in collection</small></article>
          <article class="stat"><span>Available copies</span><strong>{{availableCount}}</strong><small>Ready to issue</small></article>
          <article class="stat"><span>Members</span><strong>{{members.length}}</strong><small>Registered readers</small></article>
          <article class="stat"><span>Active loans</span><strong>{{activeLoans}}</strong><small>Currently issued</small></article>
        </div>
        <div class="panel"><div class="panel-head"><div><h2>Recently added books</h2><p class="muted">Your latest collection updates</p></div><button class="primary" (click)="tab='books'">Manage books →</button></div>
          <div class="table-wrap"><table><thead><tr><th>BOOK</th><th>AUTHOR</th><th>CATEGORY</th><th>AVAILABLE</th></tr></thead><tbody>
            <tr *ngFor="let b of books.slice(0,5)"><td><b>{{b.title}}</b><small>{{b.isbn}}</small></td><td>{{b.author}}</td><td><span class="pill">{{b.category}}</span></td><td>{{b.availableCopies}} / {{b.totalCopies}}</td></tr>
            <tr *ngIf="!books.length"><td colspan="4" class="empty">No books yet. Add your first book from the Books section.</td></tr>
          </tbody></table></div>
        </div>
      </section>
      <section *ngIf="tab==='books'">
        <div class="toolbar"><input class="search" [(ngModel)]="search" (ngModelChange)="loadBooks()" placeholder="Search title, author or ISBN..."><button class="primary" (click)="newBook()">＋ Add book</button></div>
        <div class="panel"><div class="table-wrap"><table><thead><tr><th>BOOK DETAILS</th><th>AUTHOR</th><th>ISBN</th><th>CATEGORY</th><th>STOCK</th><th>ACTIONS</th></tr></thead><tbody>
          <tr *ngFor="let b of books"><td><b>{{b.title}}</b></td><td>{{b.author}}</td><td>{{b.isbn}}</td><td>{{b.category}}</td><td>{{b.availableCopies}} / {{b.totalCopies}}</td><td><button class="link" (click)="editBook(b)">Edit</button><button class="link danger" (click)="deleteBook(b)">Delete</button></td></tr>
          <tr *ngIf="!books.length"><td colspan="6" class="empty">No matching books found.</td></tr>
        </tbody></table></div></div>
        <div class="panel form-panel" *ngIf="showBookForm"><h2>{{editingBook ? 'Edit book' : 'Add a new book'}}</h2>
          <form (ngSubmit)="saveBook()"><div class="form-grid">
            <label>Book title<input name="title" [(ngModel)]="bookForm.title" required maxlength="120"></label>
            <label>Author<input name="author" [(ngModel)]="bookForm.author" required maxlength="80"></label>
            <label>ISBN<input name="isbn" [(ngModel)]="bookForm.isbn" required></label>
            <label>Category<input name="category" [(ngModel)]="bookForm.category" required></label>
            <label>Total copies<input type="number" name="totalCopies" [(ngModel)]="bookForm.totalCopies" min="1" required></label>
          </div><div class="actions"><button type="button" class="secondary" (click)="showBookForm=false">Cancel</button><button class="primary" type="submit">Save book</button></div></form>
        </div>
      </section>
      <section *ngIf="tab==='members'">
        <div class="toolbar"><h2>Registered members</h2><button class="primary" (click)="showMemberForm=!showMemberForm">＋ Add member</button></div>
        <div class="panel form-panel" *ngIf="showMemberForm"><form (ngSubmit)="saveMember()"><div class="form-grid">
          <label>Full name<input name="name" [(ngModel)]="memberForm.name" required></label>
          <label>Email address<input type="email" name="email" [(ngModel)]="memberForm.email" required></label>
          <label>Phone<input name="phone" [(ngModel)]="memberForm.phone"></label>
        </div><div class="actions"><button type="button" class="secondary" (click)="showMemberForm=false">Cancel</button><button class="primary">Save member</button></div></form></div>
        <div class="panel"><div class="table-wrap"><table><thead><tr><th>NAME</th><th>EMAIL</th><th>PHONE</th><th>ACTION</th></tr></thead><tbody>
          <tr *ngFor="let m of members"><td><b>{{m.name}}</b></td><td>{{m.email}}</td><td>{{m.phone || '—'}}</td><td><button class="link danger" (click)="deleteMember(m)">Delete</button></td></tr>
          <tr *ngIf="!members.length"><td colspan="4" class="empty">No members registered.</td></tr>
        </tbody></table></div></div>
      </section>
      <section *ngIf="tab==='loans'">
        <div class="panel form-panel"><h2>Issue a book</h2><form (ngSubmit)="issueBook()"><div class="form-grid">
          <label>Select book<select name="book" [(ngModel)]="loanForm.bookId" required><option value="">Choose a book</option><option *ngFor="let b of books" [value]="b._id" [disabled]="b.availableCopies<1">{{b.title}} ({{b.availableCopies}} available)</option></select></label>
          <label>Select member<select name="member" [(ngModel)]="loanForm.memberId" required><option value="">Choose a member</option><option *ngFor="let m of members" [value]="m._id">{{m.name}}</option></select></label>
          <label>Due date<input type="date" name="dueDate" [(ngModel)]="loanForm.dueDate" required></label>
        </div><div class="actions"><button class="primary">Issue book</button></div></form></div>
        <div class="panel"><h2>Loan records</h2><div class="table-wrap"><table><thead><tr><th>BOOK</th><th>MEMBER</th><th>ISSUED</th><th>DUE DATE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>
          <tr *ngFor="let l of loans"><td>{{l.book?.title || 'Book record'}}</td><td>{{l.member?.name || 'Member record'}}</td><td>{{l.issueDate | date:'mediumDate'}}</td><td>{{l.dueDate | date:'mediumDate'}}</td><td><span class="pill" [class.overdue]="l.status==='issued' && isOverdue(l)">{{l.status==='returned'?'Returned':(isOverdue(l)?'Overdue':'Issued')}}</span></td><td><button *ngIf="l.status==='issued'" class="link" (click)="returnBook(l)">Return</button></td></tr>
          <tr *ngIf="!loans.length"><td colspan="6" class="empty">No loan records yet.</td></tr>
        </tbody></table></div></div>
      </section>
      <footer>Bookwise Library Manager <span>Built with Angular · Express · MongoDB</span></footer>
    </main>
  </div>`
})
export class AppComponent implements OnInit {
  private http = inject(HttpClient);
  tab = 'overview'; books: Book[] = []; members: Member[] = []; loans: Loan[] = [];
  search = ''; message = ''; isError = false; showBookForm = false; showMemberForm = false;
  editingBook: string | null = null;
  bookForm: any = this.emptyBook(); memberForm: any = {name:'',email:'',phone:''};
  loanForm: any = {bookId:'',memberId:'',dueDate:''};
  get pageTitle() { return ({overview:'Overview',books:'Books collection',members:'Members',loans:'Issue & returns'} as any)[this.tab]; }
  get availableCount() { return this.books.reduce((n,b)=>n+b.availableCopies,0); }
  get activeLoans() { return this.loans.filter(l=>l.status==='issued').length; }
  ngOnInit() { this.refresh(); }
  emptyBook() { return {title:'',author:'',isbn:'',category:'',totalCopies:1}; }
  notify(msg:string, error=false) { this.message=msg; this.isError=error; setTimeout(()=>this.message='',3500); }
  refresh() { this.loadBooks(); this.http.get<Member[]>('/api/members').subscribe({next:x=>this.members=x,error:e=>this.notify(e.error?.message||'Could not load members',true)}); this.loadLoans(); }
  loadBooks() { this.http.get<Book[]>('/api/books',{params:{q:this.search}}).subscribe({next:x=>this.books=x,error:e=>this.notify(e.error?.message||'Could not load books',true)}); }
  loadLoans() { this.http.get<Loan[]>('/api/loans').subscribe({next:x=>this.loans=x,error:e=>this.notify(e.error?.message||'Could not load loans',true)}); }
  newBook() { this.editingBook=null; this.bookForm=this.emptyBook(); this.showBookForm=true; }
  editBook(b:Book) { this.editingBook=b._id; this.bookForm={...b}; this.showBookForm=true; }
  saveBook() {
    const req=this.editingBook?this.http.put('/api/books/'+this.editingBook,this.bookForm):this.http.post('/api/books',this.bookForm);
    req.subscribe({next:()=>{this.showBookForm=false;this.notify('Book saved successfully');this.loadBooks();},error:e=>this.notify(e.error?.message||'Unable to save book',true)});
  }
  deleteBook(b:Book) { if(confirm('Delete '+b.title+'?')) this.http.delete('/api/books/'+b._id).subscribe({next:()=>{this.notify('Book deleted');this.loadBooks();},error:e=>this.notify(e.error?.message||'Unable to delete book',true)}); }
  saveMember() { this.http.post('/api/members',this.memberForm).subscribe({next:()=>{this.showMemberForm=false;this.memberForm={name:'',email:'',phone:''};this.notify('Member added');this.refresh();},error:e=>this.notify(e.error?.message||'Unable to add member',true)}); }
  deleteMember(m:Member) { if(confirm('Delete '+m.name+'?')) this.http.delete('/api/members/'+m._id).subscribe({next:()=>{this.notify('Member deleted');this.refresh();},error:e=>this.notify(e.error?.message||'Unable to delete member',true)}); }
  issueBook() { this.http.post('/api/loans',this.loanForm).subscribe({next:()=>{this.loanForm={bookId:'',memberId:'',dueDate:''};this.notify('Book issued successfully');this.refresh();},error:e=>this.notify(e.error?.message||'Unable to issue book',true)}); }
  returnBook(l:Loan) { this.http.patch('/api/loans/'+l._id+'/return',{}).subscribe({next:()=>{this.notify('Book returned successfully');this.refresh();},error:e=>this.notify(e.error?.message||'Unable to return book',true)}); }
  isOverdue(l:Loan) { return l.status==='issued' && new Date(l.dueDate)<new Date(); }
}
