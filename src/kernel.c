/* Radix-2 transform. All supported sizes divide N. */
#define N 8192
static double real[N], imag[N], cosine[N/2], sine[N/2];
unsigned rptr(void){return (unsigned)real;}
unsigned iptr(void){return (unsigned)imag;}
unsigned cptr(void){return (unsigned)cosine;}
unsigned sptr(void){return (unsigned)sine;}
void transform(unsigned n){
 if(n<2||n>N||(n&(n-1)))return;
 for(unsigned i=1,j=0;i<n;i++){
  unsigned bit=n>>1;
  for(;j&bit;bit>>=1) j^=bit;
  j^=bit;
  if(i<j){double a=real[i],b=imag[i];real[i]=real[j];imag[i]=imag[j];real[j]=a;imag[j]=b;}
 }
 for(unsigned len=2;len<=n;len<<=1){unsigned half=len>>1,step=N/len;
  for(unsigned i=0;i<n;i+=len)for(unsigned j=0;j<half;j++){
   unsigned a=i+j,b=a+half,k=j*step;
   double wr=cosine[k],wi=sine[k],r=real[b]*wr-imag[b]*wi,v=real[b]*wi+imag[b]*wr;
   real[b]=real[a]-r;imag[b]=imag[a]-v;real[a]+=r;imag[a]+=v;
  }
 }
}
