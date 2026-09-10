package cn.gok.constant;


//常量类，让代码变得更加优雅，方便统一管理，存放一些项目中会用到的常量
public final class AuthConstant {
    //不对外提供构造方法
    private AuthConstant() {
    }
    /** request attribute 中存放 JWT Claims 的键名 */
    public static final String CLAIMS_ATTR = "claims";

    /** JWT payload 中的用户 ID 键名 */
    public static final String CLAIM_USER_ID = "userId";
    /** JWT payload 中的用户名键名 */
    public static final String CLAIM_NAME = "name";
    /** JWT payload 中的角色键名 */
    public static final String CLAIM_ROLE = "role";

    /** 角色值：管理员 */
    public static final String ROLE_ADMIN = "admin";
    /** 角色值：普通用户 */
    public static final String ROLE_USER = "user";
}
